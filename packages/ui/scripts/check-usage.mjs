#!/usr/bin/env node

import { spawn, spawnSync } from 'node:child_process'
import { existsSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { createServer } from 'node:net'
import { tmpdir } from 'node:os'
import { dirname, join, relative, resolve } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'

import { loadChromium, operatePage, parseStep } from '../src/cli/page.js'
import { importsOf, readBlocks } from './lib/blocks.mjs'
import {
  buildWorkspace,
  installConsumerApp,
  packAzionUiMcp,
  packWorkspace,
  runLogged,
  writeConsumerApp
} from './lib/consumer-app.mjs'

const PKG = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const ROOT = resolve(PKG, '../..')

export const USAGE = [
  'usage: node scripts/check-usage.mjs <component-or-block> "<intent prompt>" [options]',
  '       node scripts/check-usage.mjs --task <id> [options]   (a fixed task of usage-tasks.json)',
  '       node scripts/check-usage.mjs --list-tasks',
  '',
  '  <component-or-block>  an export subpath (date-picker) or a block id (auth/auth-sign-in, sign-in)',
  '  "<intent prompt>"     what a product team would ask for, without naming the component',
  '',
  'options:',
  '  --task <id>           run a fixed task: its target, its prompt and the other imports it expects',
  '  --list-tasks          print the fixed tasks and exit',
  '  --max-turns <n>       turns for the claude session (default 40)',
  '  --min-coverage <r>    share of a block imports the app must use (default 0.8)',
  '  --report <file>       also write the Markdown report to <file>',
  '  --skip-build          reuse the built theme, icons and catalog',
  '  --no-page             skip the page check (the agent does not use the page it built)',
  '  --keep                keep the temporary app',
  '  --dry-run             resolve the target and print the plan; no install, no claude'
].join('\n')

export function readUsageTasks(pkgRoot = PKG) {
  return JSON.parse(readFileSync(join(pkgRoot, 'scripts', 'usage-tasks.json'), 'utf8')).tasks
}

export function parseUsageArgs(argv) {
  const opts = {
    target: null,
    prompt: null,
    task: null,
    listTasks: false,
    also: [],
    maxTurns: 40,
    minCoverage: 0.8,
    report: null,
    skipBuild: false,
    page: true,
    keep: false,
    dryRun: false
  }
  const positional = []
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i]
    if (arg === '--') continue
    if (arg === '--keep') opts.keep = true
    else if (arg === '--dry-run') opts.dryRun = true
    else if (arg === '--skip-build') opts.skipBuild = true
    else if (arg === '--no-page') opts.page = false
    else if (arg === '--list-tasks') opts.listTasks = true
    else if (arg === '--task') opts.task = argv[++i] ?? ''
    else if (arg === '--max-turns') opts.maxTurns = Number(argv[++i])
    else if (arg === '--min-coverage') opts.minCoverage = Number(argv[++i])
    else if (arg === '--report') opts.report = argv[++i] ?? null
    else if (arg.startsWith('--')) throw new Error(`unknown option ${arg}`)
    else positional.push(arg)
  }
  if (opts.listTasks) return opts
  if (opts.task !== null) {
    if (positional.length) throw new Error('--task takes no <component-or-block> or prompt')
    const task = readUsageTasks().find((t) => t.id === opts.task)
    if (!task) throw new Error(`unknown task "${opts.task}"; see --list-tasks`)
    opts.target = task.target
    opts.prompt = task.prompt
    opts.also = task.also ?? []
  } else {
    if (positional.length !== 2) {
      throw new Error('expected exactly two arguments: <component-or-block> "<intent prompt>"')
    }
    ;[opts.target, opts.prompt] = positional.map((s) => s.trim())
  }
  if (!opts.target) throw new Error('the component or block is empty')
  if (!opts.prompt) throw new Error('the intent prompt is empty')
  if (!Number.isInteger(opts.maxTurns) || opts.maxTurns < 1) {
    throw new Error('--max-turns must be a positive integer')
  }
  if (!(opts.minCoverage > 0 && opts.minCoverage <= 1)) {
    throw new Error('--min-coverage must be a number in (0, 1]')
  }
  if (opts.report === '') throw new Error('--report needs a file')
  return opts
}

export function resolveTarget(target, pkgRoot = PKG) {
  const exportsMap = JSON.parse(readFileSync(join(pkgRoot, 'package.json'), 'utf8')).exports ?? {}
  if (exportsMap[`./${target}`] && !target.includes('/')) {
    return { kind: 'component', id: target, expected: [target] }
  }
  const blocks = readBlocks(pkgRoot)
  const ids = Object.keys(blocks)
  const matches = ids.includes(target)
    ? [target]
    : ids.filter((id) => id.endsWith(`/${target}`) || blocks[id].name === target)
  if (matches.length > 1) {
    throw new Error(`"${target}" matches several blocks: ${matches.join(', ')}; pass the full id`)
  }
  if (!matches.length) {
    throw new Error(`"${target}" is neither a package export nor a block id`)
  }
  const id = matches[0]
  return {
    kind: 'block',
    id,
    expected: [...new Set(importsOf(blocks[id].sfc).map((i) => i.subpath))].sort()
  }
}

function vueFiles(dir) {
  if (!existsSync(dir)) return []
  const out = []
  for (const e of readdirSync(dir, { withFileTypes: true })) {
    const p = join(dir, e.name)
    if (e.isDirectory()) {
      if (e.name !== 'node_modules') out.push(...vueFiles(p))
    } else if (e.name.endsWith('.vue')) out.push(p)
  }
  return out.sort()
}

export function collectAzionUiImports(appDir) {
  const files = vueFiles(join(appDir, 'src'))
  const imports = new Map()
  for (const file of files) {
    for (const { subpath } of importsOf(readFileSync(file, 'utf8'))) {
      const rel = relative(appDir, file).split('\\').join('/')
      imports.set(subpath, [...(imports.get(subpath) ?? []), rel])
    }
  }
  return { files: files.map((f) => relative(appDir, f).split('\\').join('/')), imports }
}

// A reviewed block lays its form fields in `SettingsRow` (label, control, `FieldError`), so a page
// started from such a block does the `Field` job without importing `Field` (R4-OD-2).
export const SAME_JOB = { field: ['settings-row'] }

export function importedAs(scan, id) {
  const where = [...(scan.imports.get(id) ?? []), ...(scan.imports.get(`${id}-root`) ?? [])]
  return where.length ? [...new Set(where)] : null
}

export function evaluateUsage({
  target,
  scan,
  doctorExitCode,
  minCoverage = 0.8,
  also = [],
  page = null
}) {
  const checks = [
    {
      name: 'src/**/*.vue written',
      pass: scan.files.length > 0,
      detail: `${scan.files.length} file(s)`
    }
  ]
  if (target.kind === 'component') {
    const where = importedAs(scan, target.id)
    checks.push({
      name: `imports @aziontech/ui/${target.id}`,
      pass: Boolean(where),
      detail: where ? where.join(', ') : 'not imported by any src/**/*.vue'
    })
  } else {
    const used = target.expected.filter((s) => scan.imports.has(s))
    const missing = target.expected.filter((s) => !scan.imports.has(s))
    const coverage = target.expected.length ? used.length / target.expected.length : 0
    checks.push({
      name: `uses block ${target.id}`,
      pass: coverage >= minCoverage,
      detail: `${used.length}/${target.expected.length} of its imports (need ${Math.round(minCoverage * 100)} %)${missing.length ? `; missing ${missing.join(', ')}` : ''}`
    })
  }
  for (const subpath of also) {
    const where = [subpath, ...(SAME_JOB[subpath] ?? [])]
      .map((id) => importedAs(scan, id))
      .find(Boolean)
    checks.push({
      name: `imports @aziontech/ui/${[subpath, ...(SAME_JOB[subpath] ?? [])].join(' or ')}`,
      pass: Boolean(where),
      detail: where ? where.join(', ') : 'not imported by any src/**/*.vue'
    })
  }
  if (page) checks.push(...pageChecks(page))
  checks.push({
    name: 'azion-ui doctor',
    pass: doctorExitCode === 0,
    detail: doctorExitCode === 0 ? 'no failure' : `exit ${doctorExitCode}`
  })
  return { pass: checks.every((c) => c.pass), checks }
}

export const PAGE_CHECK_FILE = 'page-check.txt'

export function pagePrompt(url) {
  return [
    '',
    '',
    `When the page is built, check that it works the way a person uses it. The app is running at ${url} (Vite reloads on save; render your page from src/App.vue).`,
    `Drive it with \`npx @aziontech/ui page ${url} <step>...\` (or the check_page tool of the azion-ui MCP server): read the accessibility tree it prints, then fill the form or use the controls, submit, and expect the success state, addressing every control by role and accessible name (type textbox "Name" "shop-api", select combobox "Region" "Europe", click button "Save", expect text "was created"). Fix the page until every step passes.`,
    `Then write the passing steps to ${PAGE_CHECK_FILE} at the project root with your file-writing tool, one step per line, ending with at least one expect step.`
  ].join('\n')
}

export function readPageSteps(text) {
  return String(text ?? '')
    .split('\n')
    .map((line) => line.trim())
    .filter((line) => line && !line.startsWith('#'))
}

export function pageStepProblems(lines) {
  const problems = []
  const steps = []
  for (const line of lines) {
    try {
      steps.push(parseStep(line))
    } catch (error) {
      problems.push(`${line}: ${error.message}`)
    }
  }
  if (!steps.some((s) => ['click', 'type', 'press', 'select', 'open'].includes(s.action)))
    problems.push('no step uses the page (click, type, press, select or open)')
  if (steps.at(-1)?.action !== 'expect') problems.push('the last step is not an expect step')
  return problems
}

export function pageChecks({ lines, result }) {
  const problems = lines ? pageStepProblems(lines) : [`${PAGE_CHECK_FILE} was not written`]
  const checks = [
    {
      name: `${PAGE_CHECK_FILE} written`,
      pass: problems.length === 0,
      detail: problems.length ? problems.join('; ') : `${lines.length} step(s)`
    }
  ]
  if (!problems.length) {
    const failed = result?.steps?.find((s) => !s.ok)
    const detail = result?.error
      ? result.error
      : failed
        ? `${failed.step}: ${failed.error}`
        : result?.errors?.length
          ? `page error: ${result.errors[0]}`
          : `${result?.steps?.length ?? 0} step(s) passed`
    checks.push({ name: 'the agent uses the page it built', pass: Boolean(result?.ok), detail })
  }
  return checks
}

export function freePort() {
  return new Promise((resolvePort, reject) => {
    const server = createServer()
    server.once('error', reject)
    server.listen(0, '127.0.0.1', () => {
      const { port } = server.address()
      server.close(() => resolvePort(port))
    })
  })
}

export function playwrightVersion(pkgRoot = PKG) {
  return JSON.parse(
    readFileSync(
      createRequire(join(pkgRoot, 'package.json')).resolve('playwright/package.json'),
      'utf8'
    )
  ).version
}

async function startDevServer(app, port) {
  const vite = join(app, 'node_modules/vite/bin/vite.js')
  const child = spawn(
    process.execPath,
    [vite, '--port', String(port), '--strictPort', '--host', '127.0.0.1'],
    {
      cwd: app,
      stdio: ['ignore', 'pipe', 'pipe'],
      env: { ...process.env, CI: 'true' }
    }
  )
  const url = `http://127.0.0.1:${port}/`
  const until = Date.now() + 60_000
  while (Date.now() < until) {
    if (child.exitCode !== null) throw new Error(`vite exited with ${child.exitCode}`)
    try {
      if ((await fetch(url)).ok) return { child, url }
    } catch {}
    await new Promise((done) => setTimeout(done, 250))
  }
  child.kill()
  throw new Error(`vite did not answer on ${url} within 60 s`)
}

export async function runPageCheck(app, url) {
  const file = join(app, PAGE_CHECK_FILE)
  const lines = existsSync(file) ? readPageSteps(readFileSync(file, 'utf8')) : null
  if (!lines || pageStepProblems(lines).length) return { lines, result: null }
  const chromium = await loadChromium(app)
  const result = await operatePage(app, url, lines, { chromium, timeout: 10_000 })
  return { lines, result }
}

export const USAGE_ALLOWED_TOOLS = [
  'Read',
  'Write',
  'Edit',
  'MultiEdit',
  'Glob',
  'Grep',
  'LS',
  'mcp__azion-ui',
  'Bash(npx @aziontech/ui:*)',
  'Bash(npx eslint:*)'
]

export function claudeArgs(prompt, maxTurns) {
  return [
    '-p',
    prompt,
    '--permission-mode',
    'acceptEdits',
    '--allowedTools',
    USAGE_ALLOWED_TOOLS.join(','),
    '--max-turns',
    String(maxTurns),
    '--output-format',
    'json',
    '--mcp-config',
    '.mcp.json',
    '--strict-mcp-config'
  ]
}

export function pinMcpToInstalledPackage(appDir) {
  const file = join(appDir, '.mcp.json')
  const config = existsSync(file) ? JSON.parse(readFileSync(file, 'utf8')) : {}
  config.mcpServers = {
    ...config.mcpServers,
    'azion-ui': {
      command: 'node',
      args: [join(appDir, 'node_modules/@aziontech/ui-mcp/src/server.js')]
    }
  }
  writeFileSync(file, JSON.stringify(config, null, 2) + '\n')
  return config
}

export function createUsageApp(work, tarballs) {
  const app = join(work, 'app')
  writeConsumerApp(app, tarballs)
  return app
}

export function parseClaudeResult(stdout) {
  try {
    const json = JSON.parse(stdout)
    return {
      ok: !json.is_error,
      turns: json.num_turns ?? null,
      costUsd: json.total_cost_usd ?? null,
      result: String(json.result ?? '').slice(0, 2000)
    }
  } catch {
    return { ok: false, turns: null, costUsd: null, result: String(stdout).slice(0, 2000) }
  }
}

export function formatUsageReport({ target, prompt, verdict, session }) {
  const lines = [
    `### Usage check: ${target.kind} \`${target.id}\``,
    '',
    `Prompt: ${prompt}`,
    '',
    '| Check | Result | Detail |',
    '| --- | --- | --- |',
    ...verdict.checks.map((c) => `| ${c.name} | ${c.pass ? 'pass' : '**FAIL**'} | ${c.detail} |`)
  ]
  if (session) {
    lines.push('', `Session: ${session.turns ?? '?'} turns, $${session.costUsd ?? '?'}.`)
  }
  lines.push('', verdict.pass ? 'Usage check passed.' : 'Usage check FAILED.')
  return lines.join('\n')
}

async function main() {
  let opts
  try {
    opts = parseUsageArgs(process.argv.slice(2))
  } catch (e) {
    process.stderr.write(`usage-check: ${e.message}\n\n${USAGE}\n`)
    return 2
  }
  if (opts.listTasks) {
    for (const task of readUsageTasks()) {
      process.stdout.write(`${task.id}\t${task.target}\t${task.prompt}\n`)
    }
    return 0
  }
  let target
  try {
    target = resolveTarget(opts.target)
  } catch (e) {
    process.stderr.write(`usage-check: ${e.message}\n`)
    return 2
  }
  if (opts.dryRun) {
    process.stdout.write(
      JSON.stringify(
        {
          target,
          prompt: opts.prompt,
          page: opts.page
            ? { file: PAGE_CHECK_FILE, prompt: pagePrompt('http://127.0.0.1:<port>/') }
            : null,
          claude: ['claude', ...claudeArgs(opts.prompt, opts.maxTurns)]
        },
        null,
        2
      ) + '\n'
    )
    return 0
  }
  if (spawnSync('claude', ['--version'], { encoding: 'utf8' }).status !== 0) {
    process.stderr.write(
      'usage-check: the `claude` CLI is not on PATH (npm i -g @anthropic-ai/claude-code).\n'
    )
    return 2
  }

  const work = mkdtempSync(join(tmpdir(), 'azion-ui-usage-'))
  let devServer = null
  try {
    if (!opts.skipBuild) buildWorkspace(ROOT)
    const tarballs = join(work, 'tarballs')
    const app = createUsageApp(work, {
      ...packWorkspace(ROOT, tarballs),
      azionUiMcpTgz: packAzionUiMcp(ROOT, tarballs),
      devDependencies: opts.page ? { playwright: playwrightVersion() } : {}
    })
    const cli = join(app, 'node_modules/@aziontech/ui/src/cli/cli.js')
    installConsumerApp(app)
    runLogged('node', [cli, 'init', '--yes'], app)
    installConsumerApp(app)
    pinMcpToInstalledPackage(app)

    let prompt = opts.prompt
    if (opts.page) {
      devServer = await startDevServer(app, await freePort())
      prompt += pagePrompt(devServer.url)
    }

    process.stdout.write(`\n$ claude -p <prompt> … (cwd: ${app})\n`)
    const claude = spawnSync('claude', claudeArgs(prompt, opts.maxTurns), {
      cwd: app,
      encoding: 'utf8',
      maxBuffer: 64 * 1024 * 1024,
      env: { ...process.env, CI: 'true' }
    })
    const session = parseClaudeResult(claude.stdout ?? '')
    writeFileSync(join(work, 'claude-output.json'), claude.stdout ?? '')

    const doctor = spawnSync('node', [cli, 'doctor'], { cwd: app, encoding: 'utf8' })
    process.stdout.write(doctor.stdout ?? '')
    const page = devServer ? await runPageCheck(app, devServer.url) : null
    const verdict = evaluateUsage({
      target,
      scan: collectAzionUiImports(app),
      doctorExitCode: doctor.status,
      minCoverage: opts.minCoverage,
      also: opts.also,
      page
    })
    if (!session.ok)
      verdict.checks.unshift({ name: 'claude session', pass: false, detail: session.result })
    verdict.pass = verdict.checks.every((c) => c.pass)

    const report = formatUsageReport({ target, prompt: opts.prompt, verdict, session })
    process.stdout.write(`\n${report}\n`)
    if (opts.report) writeFileSync(resolve(process.cwd(), opts.report), report + '\n')
    return verdict.pass ? 0 : 1
  } finally {
    devServer?.child.kill()
    if (opts.keep) process.stdout.write(`\nworkdir kept: ${work}\n`)
    else rmSync(work, { recursive: true, force: true })
  }
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  main().then(
    (code) => process.exit(code),
    (error) => {
      process.stderr.write(`usage-check: ${error?.stack || error}\n`)
      process.exit(1)
    }
  )
}
