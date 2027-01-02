import assert from 'node:assert/strict'
import { mkdtempSync, readFileSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, resolve } from 'node:path'
import test from 'node:test'
import { fileURLToPath } from 'node:url'

import {
  GATES,
  POOLED_GATES,
  SIX_ZERO_TITLE,
  failureReport,
  formatTable,
  parseGateArgs,
  resolvePrTitle,
  selectGates
} from '../../scripts/run-gates.mjs'
import {
  TOOLKIT_PARTS,
  parseToolkitArgs,
  partFiles,
  toolkitFiles
} from '../../scripts/test-toolkit.mjs'

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '../../../..')
const workflow = readFileSync(resolve(ROOT, '.github/workflows/governance.yml'), 'utf8')
const pkg = JSON.parse(readFileSync(resolve(ROOT, 'packages/ui/package.json'), 'utf8'))

const scriptsFor = (step) => {
  const file = step.find((a) => a.endsWith('.mjs'))
  if (!file) return []
  return Object.entries(pkg.scripts)
    .filter(([, cmd]) => cmd.includes(file))
    .map(([name]) => name)
}

const ciRuns = [...workflow.matchAll(/^\s+run: (?!\|)(.+)$/gm)].map((m) => m[1].trim())

const ciCovers = (gate, step) => {
  if (gate.ci) return ciRuns.includes(gate.ci)
  if (gate.root) return ciRuns.includes(step.join(' '))
  if (step[0] === 'git') return true
  if (step.join(' ') === 'pnpm exec vitest run') {
    return ciRuns.some((line) => line.startsWith('pnpm exec vitest run --shard='))
  }
  const scripts = scriptsFor(step)
  return scripts.some(
    (name) =>
      new RegExp(`ui (run )?${name}\\n`).test(workflow) ||
      new RegExp(`pnpm run ${name}\\n\\s+working-directory: packages/ui\\n`).test(workflow)
  )
}

test('every local gate also runs in the governance workflow', () => {
  for (const gate of GATES) {
    for (const step of gate.steps) {
      assert.ok(ciCovers(gate, step), `${gate.id}: ${step.join(' ')} is not in governance.yml`)
    }
  }
})

const CI_ONLY = {
  'pnpm install --frozen-lockfile': 'setup',
  'pnpm exec playwright install --with-deps chromium': 'setup',
  'pnpm run check:audit': 'needs the npm advisory service; run pnpm gates at the root',
  'pnpm run test:time-zones':
    'the date components in three more time zones, about 30 s; the browser gate runs them in UTC',
  'pnpm --filter @aziontech/ui run check:review-record':
    'reads the text of the pull request; pnpm --filter @aziontech/ui check:reading-list --changed --pr prints its lines',
  'pnpm check:pack': 'about 35 s of npm pack',
  'pnpm build:icons':
    'builds the icon font the styled browser tests load; build:docs builds it too',
  'pnpm build:docs': 'a full docs build',
  'pnpm check:docs:links': 'needs the docs build',
  'pnpm test:docs:shell':
    'needs the docs build and Chromium; pnpm test:docs:shell after pnpm build:docs',
  'pnpm test:docs:first-paint':
    'needs the docs build and Chromium; pnpm test:docs:first-paint after pnpm build:docs',
  'pnpm test:docs:smoke':
    'needs the docs build and Chromium; pnpm test:docs:smoke after pnpm build:docs',
  'pnpm check:docs:editor-chunks': 'needs the docs build; pnpm test:docs covers its logic',
  'pnpm --filter @aziontech/ui-docs run check:dist':
    'needs the docs and demos builds; pnpm test:docs covers its logic',
  'pnpm --filter @aziontech/ui-docs run check:external-links':
    'needs the docs build, lychee and the network (it requests every external link)',
  'pnpm --filter @aziontech/ui-docs run check:lighthouse':
    'needs both built sites, Chromium and the network (npx downloads Lighthouse); about 2 min',
  'pnpm build:demos:docs': 'the demos build the docs site copies in; needs the MCP build',
  'pnpm --filter @aziontech/ui-demos run build': 'a full demos build',
  'pnpm --filter @aziontech/ui run test:consume': 'installs and builds a consumer app',
  'pnpm --filter @aziontech/ui run check:package-lint':
    'packs theme, icons and ui and downloads publint and arethetypeswrong (about 40 s)',
  'pnpm --filter @aziontech/ui run check:consumer-types': 'packs and builds a consumer app',
  'pnpm exec vitest run --shard=${{ matrix.shard }}/4':
    'the browser suite in four shards; locally the browser gate runs it whole',
  'pnpm --filter @aziontech/ui-visual exec playwright test --grep-invert "answers a (click|tap)" --shard=${{ matrix.shard }}/8':
    'the styled visual suite, needs the built sites',
  'pnpm --filter @aziontech/ui-visual exec playwright test --grep "answers a (click|tap)" --shard=${{ matrix.shard }}/8 --output=test-results/clicks':
    'the styled visual suite, needs the built sites',
  'git config --global --add safe.directory "$GITHUB_WORKSPACE"':
    'the visual job runs in a container that does not own the checkout',
  'node apps/visual/scripts/changed-scope.mjs --base HEAD^1 --out "$RUNNER_TEMP/probe-scope.json" || rm -f "$RUNNER_TEMP/probe-scope.json"':
    'scopes the visual probes to the pull request merge commit; needs its first parent',
  'printf \'%s\\n\' "$PR_TITLE" | pnpm exec commitlint --verbose': 'needs the PR title'
}

const gateCommand = (line) => {
  const filtered = line.match(/^pnpm --filter @aziontech\/ui (?:run )?(\S+)$/)
  const local = line.match(/^pnpm (?:run )?(\S+)$/)
  const name = filtered?.[1] ?? local?.[1]
  return GATES.some((gate) =>
    gate.steps.some((step) =>
      gate.root ? step.join(' ') === line : name && scriptsFor(step).includes(name)
    )
  )
}

test('every governance workflow step is a local gate or a named CI-only check', () => {
  for (const line of ciRuns) {
    assert.ok(
      gateCommand(line) || line in CI_ONLY,
      `governance.yml runs "${line}": add it to run-gates.mjs, or to CI_ONLY here with the reason`
    )
  }
  for (const line of Object.keys(CI_ONLY)) {
    assert.ok(ciRuns.includes(line), `CI_ONLY lists "${line}", which governance.yml no longer runs`)
  }
})

const filterPaths = (name) => {
  const block = workflow.match(new RegExp(`\\n {12}${name}:\\n((?: {14}- .+\\n)+)`))?.[1] ?? ''
  return [...block.matchAll(/- '(.+)'/g)].map((m) => m[1])
}

const jobText = (id) =>
  workflow.split(new RegExp(`\\n {2}${id}:\\n`))[1].split(/\n {2}[\w-]+:\n/)[0]

test('the docs and visual type checks run on a change to their own app', () => {
  const job = jobText('types')
  assert.match(job, /run: pnpm run typecheck:docs\n/)
  assert.match(job, /run: pnpm run typecheck:visual\n/)
  const filters = [...job.match(/\n {4}if: (.+)\n/)[1].matchAll(/outputs\.(\w+) == 'true'/g)]
  const paths = filters.flatMap((m) => filterPaths(m[1]))
  for (const path of ['packages/ui/**', 'apps/docs/**', 'apps/visual/**'])
    assert.ok(paths.includes(path), path)
})

test('a pull request job waits only for the job whose files it uses, and nothing runs twice', () => {
  const waits = { 'code-scanning': 'security-suite', 'site-pages': 'site', visual: 'site' }
  const jobs = [...workflow.split('\njobs:\n')[1].matchAll(/^ {2}([\w-]+):\n/gm)].map((m) => m[1])
  for (const id of jobs.filter((job) => job !== 'gates')) {
    const needs = jobText(id).match(/\n {4}needs: \[?([^\]\n]+)/)?.[1] ?? ''
    const others = needs.split(',').map((job) => job.trim())
    const expected = [waits[id]].filter(Boolean)
    assert.deepEqual(
      others.filter((job) => job && job !== 'changes'),
      expected,
      `${id} waits for ${needs}`
    )
  }
  assert.doesNotMatch(workflow.split('\njobs:\n')[0], /\n {2}push:/)
})

test('the component suite runs when the theme or the icons its styled suites compile change', () => {
  assert.match(jobText('tests'), /needs\.changes\.outputs\.tests == 'true'/)
  for (const path of ['packages/ui/**', 'packages/theme/**', 'packages/icons/**', 'pnpm-lock.yaml'])
    assert.ok(filterPaths('tests').includes(path), path)
})

test('the gates cover the checks that failed CI most often', () => {
  for (const id of ['format', 'types-tests', 'lint', 'typecheck', 'type-coverage', 'ssr']) {
    assert.ok(
      GATES.some((g) => g.id === id),
      `gate ${id} is missing`
    )
  }
})

test('parseGateArgs selects gates and rejects unknown ones', () => {
  assert.deepEqual(parseGateArgs(['--only', 'naming,catalog']).only, ['naming', 'catalog'])
  assert.equal(parseGateArgs(['--bail']).bail, true)
  assert.throws(() => parseGateArgs(['--only', 'nope']), /unknown gate/)
  assert.throws(() => parseGateArgs(['--what']), /unknown argument/)
})

test('formatTable prints one row per gate and the pass count', () => {
  const table = formatTable([
    { label: 'A', steps: [['node', 'a.mjs']], pass: true, seconds: 1 },
    { label: 'B', steps: [['node', 'b.mjs']], pass: false, seconds: 2 }
  ])
  assert.match(table, /\| A \| `node a.mjs` \| pass \| 1.0 s \|/)
  assert.match(table, /\| B \| .* \| \*\*FAIL\*\* \|/)
  assert.match(table, /1 of 2 gates passed\./)
})

test('a pre-push hook runs the gates, so a push never skips them', () => {
  const hook = readFileSync(resolve(ROOT, '.husky/pre-push'), 'utf8')
  assert.match(hook, /@aziontech\/ui run gates/)
})

test('the pre-push gates run the browser tests of touched components and blocks', () => {
  const gate = GATES.find((g) => g.id === 'browser-touched')
  assert.ok(gate, 'gate browser-touched is missing')
  assert.match(gate.label, /pre-push/)
  assert.ok(ciRuns.includes(gate.ci), `${gate.ci} is not in governance.yml`)
  assert.ok(!parseGateArgs(['--bail', '--full']).only)
})

test('the type coverage gate names its scope, .ts files only', () => {
  const gate = GATES.find((g) => g.id === 'type-coverage')
  assert.match(gate.label, /\.ts files/)
})

test('the API diff gets a PR title: env first, then the open PR, then the 6.0 line', () => {
  const none = () => ''
  const ui5 = { name: '@aziontech/ui', version: '5.13.0' }
  const ui6 = { name: '@aziontech/ui', version: '6.0.0' }
  assert.equal(
    resolvePrTitle({ env: { PR_TITLE: 'fix(ui): a' }, prTitle: () => 'feat!: b', pkg: ui5 }).title,
    'fix(ui): a'
  )
  assert.equal(
    resolvePrTitle({ env: { GATES_PR_TITLE: 'fix(ui): c' }, prTitle: none, pkg: ui5 }).title,
    'fix(ui): c'
  )
  assert.equal(
    resolvePrTitle({ env: {}, prTitle: () => 'feat(ui): d', pkg: ui5 }).title,
    'feat(ui): d'
  )
  assert.equal(resolvePrTitle({ env: {}, prTitle: none, pkg: ui5 }).title, SIX_ZERO_TITLE)
  assert.match(SIX_ZERO_TITLE, /^[a-z]+\([a-z-]+\)!: /)
  assert.equal(resolvePrTitle({ env: {}, prTitle: none, pkg: ui6 }).title, '')
})

test('a failing gate prints its last 40 lines, all of them with --full, and keeps the full log', () => {
  const dir = mkdtempSync(resolve(tmpdir(), 'gates-'))
  try {
    const output = Array.from({ length: 100 }, (_, i) => `line ${i + 1}`).join('\n')
    const result = { id: 'demo', label: 'Demo gate', output }
    const short = failureReport(result, { logDir: dir })
    assert.match(short, /last 40 of 100 lines; --full prints all/)
    assert.doesNotMatch(short, /^line 60$/m)
    assert.match(short, /^line 61$/m)
    const full = failureReport(result, { full: true, logDir: dir })
    assert.match(full, /^line 1$/m)
    assert.match(full, /^line 100$/m)
    assert.equal(readFileSync(resolve(dir, 'demo.log'), 'utf8'), output)
    assert.ok(full.includes(`Full output: ${resolve(dir, 'demo.log')}`))
  } finally {
    rmSync(dir, { recursive: true, force: true })
  }
})

test('parseGateArgs accepts --full', () => {
  assert.equal(parseGateArgs(['--bail', '--full']).full, true)
  assert.equal(parseGateArgs([]).full, false)
})

test('the pre-push hook prints the full output of a failing gate', () => {
  const hook = readFileSync(resolve(ROOT, '.husky/pre-push'), 'utf8')
  assert.match(hook, /run gates -- --profile branch --bail --full/)
})

test('the gates build the icons package when its dist is missing, or name the one command', async () => {
  const { ensureIconsBuild, ICONS_HINT } = await import('../../scripts/run-gates.mjs')
  const quiet = () => {}
  assert.deepEqual(
    ensureIconsBuild({ built: () => true, build: () => assert.fail('no build'), log: quiet }),
    { ok: true, built: false }
  )
  let done = false
  const built = ensureIconsBuild({
    built: () => done,
    build: () => {
      done = true
      return { status: 0 }
    },
    log: quiet
  })
  assert.deepEqual(built, { ok: true, built: true })
  const failed = ensureIconsBuild({ built: () => false, build: () => ({ status: 1 }), log: quiet })
  assert.equal(failed.ok, false)
  assert.equal(failed.message, ICONS_HINT)
  assert.match(ICONS_HINT, /pnpm build:icons/)
  assert.equal(ICONS_HINT.split('\n').length, 1)
})

test('the pool runs gates side by side within the job and memory limits', async () => {
  const { runPool } = await import('../../scripts/run-gates.mjs')
  let live = 0
  let peak = 0
  let peakMemory = 0
  const memoryOf = (g) => g.memory
  let usedMemory = 0
  const start = (gate) => {
    live++
    usedMemory += gate.memory
    peak = Math.max(peak, live)
    peakMemory = Math.max(peakMemory, usedMemory)
    const promise = new Promise((r) =>
      setTimeout(() => {
        live--
        usedMemory -= gate.memory
        r({ ...gate, pass: true })
      }, 5)
    )
    return { promise, cancel() {} }
  }
  const gates = Array.from({ length: 10 }, (_, i) => ({ id: `g${i}`, memory: i < 3 ? 4 : 1 }))
  const results = await runPool(gates, { jobs: 4, memory: 6, start, memoryOf })
  assert.equal(results.size, 10)
  assert.ok(peak <= 4, `peak ${peak}`)
  assert.ok(peakMemory <= 6, `memory ${peakMemory}`)
  assert.ok(peak > 1, 'gates ran side by side')
})

test('with --bail the pool cancels the running gates and starts no more', async () => {
  const { runPool } = await import('../../scripts/run-gates.mjs')
  const started = []
  const cancelled = []
  const start = (gate) => {
    started.push(gate.id)
    let finish
    const promise = new Promise((r) => (finish = r))
    if (gate.id === 'bad') setTimeout(() => finish({ ...gate, pass: false }), 1)
    return {
      promise,
      cancel() {
        cancelled.push(gate.id)
        finish({ ...gate, pass: false, cancelled: true })
      }
    }
  }
  const gates = [{ id: 'slow' }, { id: 'bad' }, { id: 'never' }]
  const results = await runPool(gates, { jobs: 2, memory: 10, start, bail: true })
  assert.deepEqual(started, ['slow', 'bad'])
  assert.deepEqual(cancelled, ['slow'])
  assert.equal(results.get('bad').pass, false)
  assert.ok(!results.has('never'))
})

test('the longest gates start first, from the last run timings when there are any', async () => {
  const { scheduleOrder } = await import('../../scripts/run-gates.mjs')
  const order = scheduleOrder(GATES).map((g) => g.id)
  assert.equal(order[0], 'browser')
  assert.equal(order[1], 'types-tests')
  const timed = scheduleOrder(GATES, { naming: 999 }).map((g) => g.id)
  assert.equal(timed[0], 'naming')
  assert.equal(order.length, GATES.length)
})

test('the concurrency follows the machine, and GATES_JOBS and --jobs override it', async () => {
  const { defaultConcurrency } = await import('../../scripts/run-gates.mjs')
  const GB = 1024 ** 3
  assert.deepEqual(defaultConcurrency({ env: {}, cpus: 4, memory: 16 * GB }), {
    jobs: 2,
    memory: 8
  })
  assert.deepEqual(defaultConcurrency({ env: {}, cpus: 32, memory: 64 * GB }), {
    jobs: 8,
    memory: 32
  })
  assert.equal(defaultConcurrency({ env: { GATES_JOBS: '3' }, cpus: 32 }).jobs, 3)
  assert.equal(parseGateArgs(['--jobs', '5']).jobs, 5)
  assert.equal(parseGateArgs(['--serial']).jobs, 1)
  assert.throws(() => parseGateArgs(['--jobs', '0']), /invalid --jobs/)
})

test('the pre-push hook skips a push that only deletes branches', async () => {
  const { spawnSync } = await import('node:child_process')
  const hook = resolve(ROOT, '.husky/pre-push')
  const zero = '0'.repeat(40)
  const res = spawnSync('sh', [hook], {
    input: `(delete) ${zero} refs/heads/old ${'a'.repeat(40)}\n`,
    encoding: 'utf8',
    env: { PATH: '/usr/bin:/bin', AZION_UI_GATES_DONE: '' }
  })
  assert.equal(res.status, 0, res.stderr)
})

test('the pre-push hook still runs the gates when a push updates a branch', async () => {
  const { spawnSync } = await import('node:child_process')
  const hook = resolve(ROOT, '.husky/pre-push')
  const res = spawnSync('sh', [hook], {
    input: `refs/heads/a ${'b'.repeat(40)} refs/heads/a ${'0'.repeat(40)}\n`,
    encoding: 'utf8',
    env: { PATH: '/usr/bin:/bin', AZION_UI_GATES_DONE: '' }
  })
  assert.notEqual(res.status, 0, 'the hook reached the gates command')
  assert.match(res.stderr, /pnpm/)
})

test('the browser suite is a gate that runs alone and only --no-browser skips it', () => {
  const browser = GATES.find((g) => g.id === 'browser')
  assert.ok(browser?.alone, 'the browser gate runs alone, after the pool')
  assert.equal(browser.env.VITEST_SKIP_LOAD_SENSITIVE, '1')
  assert.ok(!POOLED_GATES.includes(browser), 'gates-total measures the pooled gates only')
  assert.equal(parseGateArgs([]).browser, true)
  assert.equal(parseGateArgs(['--no-browser']).browser, false)
  assert.ok(selectGates(parseGateArgs([])).includes(browser))
  assert.ok(!selectGates(parseGateArgs(['--no-browser'])).includes(browser))
  assert.deepEqual(
    selectGates(parseGateArgs(['--only', 'browser'])).map((g) => g.id),
    ['browser']
  )
  assert.throws(() => parseGateArgs(['--no-browser', '--only', 'browser']), /contradict/)
})

test('the toolkit parts cover every toolkit test file exactly once', () => {
  const files = toolkitFiles()
  assert.ok(files.length > 100, `expected the toolkit tests, found ${files.length}`)
  const parts = [...Object.keys(TOOLKIT_PARTS), 'checks'].map((part) => partFiles(part, files))
  assert.ok(
    parts.every((list) => list.length > 0),
    'every part holds tests'
  )
  assert.deepEqual(parts.flat().sort(), files)
  assert.deepEqual(partFiles('all', files), files)
  for (const part of [...Object.keys(TOOLKIT_PARTS), 'checks']) {
    const gate = GATES.find((g) =>
      g.steps.some((step) => step.includes('scripts/test-toolkit.mjs') && step.includes(part))
    )
    assert.ok(gate, `no gate runs the toolkit part ${part}`)
    assert.ok(workflow.includes(`@aziontech/ui test:toolkit:${part}\n`), `CI runs ${part}`)
  }
  assert.equal(parseToolkitArgs(['--part', 'cli']).part, 'cli')
  assert.deepEqual(parseToolkitArgs(['--test-reporter', 'dot']).rest, ['--test-reporter', 'dot'])
  assert.throws(() => parseToolkitArgs(['--part', 'nope']), /--part takes one of/)
})
