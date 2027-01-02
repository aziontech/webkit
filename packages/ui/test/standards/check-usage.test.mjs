import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import {
  existsSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  symlinkSync,
  writeFileSync
} from 'node:fs'
import { createServer } from 'node:http'
import { createRequire } from 'node:module'
import { tmpdir } from 'node:os'
import { dirname, join, resolve } from 'node:path'
import test from 'node:test'
import { fileURLToPath } from 'node:url'

import {
  claudeArgs,
  collectAzionUiImports,
  createUsageApp,
  evaluateUsage,
  formatUsageReport,
  PAGE_CHECK_FILE,
  pageChecks,
  pagePrompt,
  pageStepProblems,
  parseClaudeResult,
  parseUsageArgs,
  pinMcpToInstalledPackage,
  playwrightVersion,
  readPageSteps,
  readUsageTasks,
  resolveTarget,
  runPageCheck
} from '../../scripts/check-usage.mjs'

const SCRIPT = resolve(dirname(fileURLToPath(import.meta.url)), '../../scripts/check-usage.mjs')

const withDir = (fn) => {
  const dir = mkdtempSync(join(tmpdir(), 'usage-check-'))
  try {
    return fn(dir)
  } finally {
    rmSync(dir, { recursive: true, force: true })
  }
}

const writeVue = (app, rel, imports) => {
  const file = join(app, rel)
  mkdirSync(dirname(file), { recursive: true })
  writeFileSync(
    file,
    `<script setup lang="ts">\n${imports.map((s, i) => `import C${i} from '@aziontech/ui/${s}'`).join('\n')}\n</script>\n<template><main /></template>\n`
  )
}

test('parseUsageArgs reads the target, the prompt and the options', () => {
  const opts = parseUsageArgs(['button', '  a primary action  ', '--max-turns', '12', '--keep'])
  assert.equal(opts.target, 'button')
  assert.equal(opts.prompt, 'a primary action')
  assert.equal(opts.maxTurns, 12)
  assert.equal(opts.keep, true)
  assert.equal(opts.minCoverage, 0.8)
})

test('parseUsageArgs rejects missing or malformed arguments', () => {
  assert.throws(() => parseUsageArgs([]), /exactly two arguments/)
  assert.throws(() => parseUsageArgs(['button']), /exactly two arguments/)
  assert.throws(() => parseUsageArgs(['button', '   ']), /prompt is empty/)
  assert.throws(() => parseUsageArgs(['button', 'x', '--max-turns', '0']), /positive integer/)
  assert.throws(() => parseUsageArgs(['button', 'x', '--min-coverage', '2']), /min-coverage/)
  assert.throws(() => parseUsageArgs(['button', 'x', '--bogus']), /unknown option/)
})

test('resolveTarget finds a component export and a block by id, suffix or name', () => {
  assert.deepEqual(resolveTarget('button'), {
    kind: 'component',
    id: 'button',
    expected: ['button']
  })
  const block = resolveTarget('auth/auth-sign-in')
  assert.equal(block.kind, 'block')
  assert.ok(block.expected.includes('button'))
  assert.equal(resolveTarget('auth-sign-in').id, 'auth/auth-sign-in')
  assert.throws(() => resolveTarget('no-such-thing-anywhere'), /neither a package export/)
})

test('createUsageApp writes a clean Vite + Vue app on the packed tarballs', () => {
  withDir((work) => {
    const app = createUsageApp(work, {
      azionUiTgz: '/t/ui.tgz',
      themeTgz: '/t/theme.tgz',
      iconsTgz: '/t/icons.tgz',
      azionUiMcpTgz: '/t/azion-ui-mcp.tgz'
    })
    const pkg = JSON.parse(readFileSync(join(app, 'package.json'), 'utf8'))
    assert.equal(pkg.dependencies['@aziontech/ui'], 'file:/t/ui.tgz')
    assert.equal(pkg.devDependencies['@aziontech/ui-mcp'], 'file:/t/azion-ui-mcp.tgz')
    assert.ok(pkg.devDependencies.vite)
    for (const f of ['vite.config.mjs', 'index.html', 'src/main.ts', 'pnpm-workspace.yaml']) {
      assert.ok(existsSync(join(app, f)), f)
    }
    assert.deepEqual(collectAzionUiImports(app).imports.size, 0)
  })
})

test('pinMcpToInstalledPackage points the Azion UI server at the installed package', () => {
  withDir((app) => {
    writeFileSync(
      join(app, '.mcp.json'),
      JSON.stringify({ mcpServers: { other: { command: 'x' }, 'azion-ui': { command: 'npx' } } })
    )
    const config = pinMcpToInstalledPackage(app)
    assert.equal(config.mcpServers['azion-ui'].command, 'node')
    assert.match(
      config.mcpServers['azion-ui'].args[0],
      /node_modules\/@aziontech\/ui-mcp\/src\/server\.js$/
    )
    assert.deepEqual(config.mcpServers.other, { command: 'x' })
  })
})

test('evaluateUsage passes a component imported by a generated .vue and doctor exit 0', () => {
  withDir((app) => {
    writeVue(app, 'src/components/Deploy.vue', ['button', 'card'])
    const target = resolveTarget('button')
    const scan = collectAzionUiImports(app)
    assert.deepEqual(scan.files, ['src/components/Deploy.vue'])
    assert.equal(evaluateUsage({ target, scan, doctorExitCode: 0 }).pass, true)
    const doctorFail = evaluateUsage({ target, scan, doctorExitCode: 1 })
    assert.equal(doctorFail.pass, false)
    assert.equal(doctorFail.checks.find((c) => c.name === 'azion-ui doctor').pass, false)
  })
})

test('evaluateUsage fails when the expected component is not imported', () => {
  withDir((app) => {
    writeVue(app, 'src/App.vue', ['card'])
    const verdict = evaluateUsage({
      target: resolveTarget('button'),
      scan: collectAzionUiImports(app),
      doctorExitCode: 0
    })
    assert.equal(verdict.pass, false)
    assert.match(
      formatUsageReport({ target: resolveTarget('button'), prompt: 'p', verdict }),
      /FAIL/
    )
  })
})

test('evaluateUsage counts the tree-shakeable root import as the component', () => {
  withDir((app) => {
    writeVue(app, 'src/App.vue', ['date-picker-root', 'field-root'])
    const verdict = evaluateUsage({
      target: resolveTarget('date-picker'),
      scan: collectAzionUiImports(app),
      doctorExitCode: 0,
      also: ['field']
    })
    assert.equal(verdict.pass, true)
    assert.equal(verdict.checks[1].detail, 'src/App.vue')
  })
})

test('evaluateUsage takes SettingsRow as the field row of a page started from a block', () => {
  withDir((app) => {
    writeVue(app, 'src/App.vue', ['date-picker-root', 'settings-row'])
    const verdict = evaluateUsage({
      target: resolveTarget('date-picker'),
      scan: collectAzionUiImports(app),
      doctorExitCode: 0,
      also: ['field']
    })
    assert.equal(verdict.pass, true)
    assert.equal(verdict.checks[2].name, 'imports @aziontech/ui/field or settings-row')
  })
})

test('evaluateUsage measures block use by the share of its imports', () => {
  const target = { kind: 'block', id: 'x/y', expected: ['a', 'b', 'c', 'd', 'e'] }
  withDir((app) => {
    writeVue(app, 'src/App.vue', ['a', 'b', 'c', 'd'])
    const scan = collectAzionUiImports(app)
    assert.equal(evaluateUsage({ target, scan, doctorExitCode: 0 }).pass, true)
    assert.equal(evaluateUsage({ target, scan, doctorExitCode: 0, minCoverage: 1 }).pass, false)
  })
})

test('claudeArgs and parseClaudeResult match the documented session', () => {
  const args = claudeArgs('make a page', 40)
  assert.deepEqual(args.slice(0, 2), ['-p', 'make a page'])
  assert.ok(args.includes('--strict-mcp-config'))
  assert.ok(
    !args.includes('--dangerously-skip-permissions'),
    'the session must not skip permissions'
  )
  assert.equal(args[args.indexOf('--permission-mode') + 1], 'acceptEdits')
  const allowed = args[args.indexOf('--allowedTools') + 1].split(',')
  assert.ok(allowed.includes('mcp__azion-ui'))
  assert.ok(allowed.includes('Bash(npx eslint:*)'))
  assert.ok(
    allowed.every((tool) => !/^Bash$|^Bash\(\*|WebFetch|WebSearch/.test(tool)),
    allowed.join(',')
  )
  assert.equal(args[args.indexOf('--max-turns') + 1], '40')
  assert.equal(args[args.indexOf('--mcp-config') + 1], '.mcp.json')
  assert.deepEqual(
    parseClaudeResult(JSON.stringify({ is_error: false, num_turns: 7, total_cost_usd: 0.4 })),
    { ok: true, turns: 7, costUsd: 0.4, result: '' }
  )
  assert.equal(parseClaudeResult('not json').ok, false)
})

test('the CLI dry run resolves the target without installing or calling claude', () => {
  const ok = spawnSync(process.execPath, [SCRIPT, 'button', 'a deploy button', '--dry-run'], {
    encoding: 'utf8'
  })
  assert.equal(ok.status, 0, ok.stderr)
  assert.equal(JSON.parse(ok.stdout).target.id, 'button')
  const bad = spawnSync(process.execPath, [SCRIPT, 'button'], { encoding: 'utf8' })
  assert.equal(bad.status, 2)
  assert.match(bad.stderr, /usage:/)
})

test('every fixed task names a real component and never tells the agent its name', () => {
  const tasks = readUsageTasks()
  assert.ok(tasks.length >= 5, `${tasks.length} tasks`)
  const ids = new Set()
  for (const task of tasks) {
    assert.ok(!ids.has(task.id), `duplicate task ${task.id}`)
    ids.add(task.id)
    for (const subpath of [task.target, ...(task.also ?? [])]) {
      assert.equal(resolveTarget(subpath).kind, 'component', `${task.id}: ${subpath}`)
    }
    const pascal = task.target
      .split('-')
      .map((word) => word[0].toUpperCase() + word.slice(1))
      .join('')
    const prompt = task.prompt.toLowerCase()
    assert.ok(!prompt.includes(pascal.toLowerCase()), `${task.id}: the prompt names ${pascal}`)
    assert.ok(!prompt.includes(task.target), `${task.id}: the prompt names ${task.target}`)
    assert.ok(!/azion[- ]ui/.test(prompt), `${task.id}: the prompt names Azion UI`)
  }
})

test('--task reads the target, the prompt and the other expected imports of a fixed task', () => {
  const opts = parseUsageArgs(['--task', 'token-expiry'])
  assert.equal(opts.target, 'date-picker')
  assert.deepEqual(opts.also, ['field'])
  assert.match(opts.prompt, /API token/)
  assert.throws(() => parseUsageArgs(['--task', 'nope']), /unknown task/)
  const scan = { files: ['src/App.vue'], imports: new Map([['date-picker', ['src/App.vue']]]) }
  const verdict = evaluateUsage({
    target: resolveTarget('date-picker'),
    scan,
    doctorExitCode: 0,
    also: ['field']
  })
  assert.equal(verdict.pass, false)
})

test('the page check is on by default, asked for in the prompt and off with --no-page', () => {
  assert.equal(parseUsageArgs(['button', 'x']).page, true)
  assert.equal(parseUsageArgs(['button', 'x', '--no-page']).page, false)
  const prompt = pagePrompt('http://127.0.0.1:5199/')
  assert.match(prompt, /npx @aziontech\/ui page http:\/\/127\.0\.0\.1:5199\//)
  assert.match(prompt, /check_page/)
  assert.match(prompt, new RegExp(PAGE_CHECK_FILE.replace('.', '\\.')))
  const dry = spawnSync(process.execPath, [SCRIPT, '--task', 'token-expiry', '--dry-run'], {
    encoding: 'utf8'
  })
  assert.equal(JSON.parse(dry.stdout).page.file, PAGE_CHECK_FILE)
  const off = spawnSync(
    process.execPath,
    [SCRIPT, '--task', 'token-expiry', '--dry-run', '--no-page'],
    {
      encoding: 'utf8'
    }
  )
  assert.equal(JSON.parse(off.stdout).page, null)
  assert.match(playwrightVersion(), /^\d+\.\d+\.\d+$/)
})

test('the steps the agent writes must use the page and end on an expect', () => {
  const lines = readPageSteps(
    '# token form\ntype textbox "Name" "ci"\n\nclick button "Create"\nexpect text "ci"\n'
  )
  assert.deepEqual(lines, ['type textbox "Name" "ci"', 'click button "Create"', 'expect text "ci"'])
  assert.deepEqual(pageStepProblems(lines), [])
  assert.deepEqual(pageStepProblems(['expect heading "Tokens"']), [
    'no step uses the page (click, type, press, select or open)'
  ])
  assert.deepEqual(pageStepProblems(['click button "Create"']), [
    'the last step is not an expect step'
  ])
  assert.match(pageStepProblems(['tap button "Create"', 'expect text "x"'])[0], /unknown action/)
})

test('pageChecks fails a missing file, a bad step list and a step the page cannot run', () => {
  const missing = pageChecks({ lines: null, result: null })
  assert.deepEqual(
    missing.map((c) => [c.name, c.pass]),
    [[`${PAGE_CHECK_FILE} written`, false]]
  )
  const lines = ['click button "Create"', 'expect text "ci"']
  const passed = pageChecks({ lines, result: { ok: true, steps: [{}, {}], errors: [] } })
  assert.deepEqual(
    passed.map((c) => c.pass),
    [true, true]
  )
  const failed = pageChecks({
    lines,
    result: { ok: false, steps: [{ step: 'click button "Create"', ok: false, error: 'Timeout' }] }
  })
  assert.equal(failed[1].pass, false)
  assert.equal(failed[1].detail, 'click button "Create": Timeout')
  const target = { kind: 'component', id: 'button', expected: ['button'] }
  const scan = { files: ['src/App.vue'], imports: new Map([['button', ['src/App.vue']]]) }
  assert.equal(evaluateUsage({ target, scan, doctorExitCode: 0 }).pass, true)
  assert.equal(
    evaluateUsage({ target, scan, doctorExitCode: 0, page: { lines: null } }).pass,
    false
  )
})

const { chromium } = await import('playwright')
const noBrowser = existsSync(chromium.executablePath())
  ? false
  : 'Chromium is not installed (npx playwright install chromium)'

test('runPageCheck replays the written steps on the running app', { skip: noBrowser }, async () => {
  const fixture = readFileSync(resolve(dirname(SCRIPT), '../test/cli/fixtures/page/form.html'))
  const http = createServer((req, res) =>
    res.writeHead(200, { 'content-type': 'text/html' }).end(fixture)
  )
  await new Promise((done) => http.listen(0, '127.0.0.1', done))
  const app = mkdtempSync(join(tmpdir(), 'usage-check-page-'))
  try {
    const url = `http://127.0.0.1:${http.address().port}/`
    mkdirSync(join(app, 'node_modules'))
    symlinkSync(
      dirname(createRequire(SCRIPT).resolve('playwright/package.json')),
      join(app, 'node_modules', 'playwright'),
      'dir'
    )
    writeFileSync(join(app, 'package.json'), '{"name":"app","private":true}')
    assert.deepEqual(await runPageCheck(app, url), { lines: null, result: null })

    writeFileSync(
      join(app, PAGE_CHECK_FILE),
      'type textbox "Name" "ci"\nclick button "Save"\nexpect text "ci was created"\n'
    )
    const passing = await runPageCheck(app, url)
    assert.equal(passing.result.ok, true, JSON.stringify(passing.result.steps))
    assert.deepEqual(
      pageChecks(passing).map((c) => c.pass),
      [true, true]
    )

    writeFileSync(join(app, PAGE_CHECK_FILE), 'click button "Publish"\nexpect text "published"\n')
    const failing = await runPageCheck(app, url)
    assert.equal(failing.result.ok, false)
    assert.equal(pageChecks(failing)[1].pass, false)
  } finally {
    http.close()
    rmSync(app, { recursive: true, force: true })
  }
})
