#!/usr/bin/env node

import { spawn, spawnSync } from 'node:child_process'
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { availableParallelism, totalmem } from 'node:os'
import { dirname, resolve } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'

import { budget, hostFactor, timeProblem } from '../../../scripts/lib/build-budgets.mjs'
import {
  cacheEnabled,
  fingerprintFiles,
  gateKey,
  globalFacts,
  openCache,
  PACKAGE_INPUTS,
  TYPECHECK_INPUTS
} from './lib/gate-cache.mjs'

const PKG = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const ROOT = resolve(PKG, '../..')
const GATE_LOG_DIR = resolve(ROOT, 'node_modules/.cache/gates')
const GATE_CACHE_FILE = resolve(GATE_LOG_DIR, 'passed.json')
const GATE_TIMINGS_FILE = resolve(GATE_LOG_DIR, 'timings.json')
const ICONS_BUILD = resolve(ROOT, 'packages/icons/dist/index.css')
export const ICONS_HINT =
  'The icons package is not built: run `pnpm build:icons` at the repo root, then the gates again.'

export const GATES = [
  {
    id: 'catalog',
    derived: true,
    label: 'Catalog in sync',
    steps: [['node', 'scripts/build-catalog.mjs', '--check']]
  },
  {
    id: 'llms',
    derived: true,
    label: 'llms.txt and Markdown pages in sync',
    steps: [['node', 'scripts/build-llms.mjs', '--check']]
  },
  {
    id: 'llms-size',
    derived: true,
    label: 'Agent-read Markdown pages under their character budget (ratcheted by a baseline)',
    steps: [['node', 'scripts/check-llms-size.mjs']]
  },
  {
    id: 'js-dts',
    derived: true,
    label: 'Declarations for runtime .js modules in sync',
    steps: [['node', 'scripts/build-js-dts.mjs', '--check']]
  },
  {
    id: 'exports',
    derived: true,
    label: 'Every source export declares types',
    steps: [['node', 'scripts/build-exports.mjs', '--check']]
  },
  {
    id: 'change-scope',
    derived: true,
    label: 'Branch changes only its own source (advisory)',
    steps: [['node', 'scripts/check-change-scope.mjs']]
  },
  { id: 'naming', label: 'Naming', steps: [['node', 'scripts/check-naming.mjs']] },
  {
    id: 'old-name',
    label: 'No old library name outside the allowed list (the package is @aziontech/ui)',
    steps: [['node', 'scripts/check-old-name.mjs']]
  },
  {
    id: 'migrations',
    label: 'Public API changes have a codemod entry',
    steps: [['node', 'scripts/check-migrations.mjs']]
  },
  {
    id: 'api-diff',
    label: 'Public API diff against the base branch',
    steps: [['node', 'scripts/check-api-diff.mjs']]
  },
  {
    id: 'marketing-inventory',
    label: 'Marketing and docs inventory',
    steps: [['node', 'scripts/check-marketing-inventory.mjs']]
  },
  {
    id: 'blocks',
    label: 'Blocks',
    steps: [['node', 'scripts/check-blocks.mjs']]
  },
  {
    id: 'demos',
    derived: true,
    label: 'Demos: block copies, pages and listed glue only, every link opens a seeded page',
    steps: [['node', 'scripts/check-demos.mjs']]
  },
  {
    id: 'examples-lint',
    label: 'Examples pass the consumer lint',
    steps: [['node', 'scripts/check-examples-lint.mjs']]
  },
  {
    id: 'generative',
    label:
      'Generative catalog: JSON props, caps, descriptions, one actionable, no markup from strings',
    steps: [['node', 'scripts/check-generative.mjs']]
  },
  {
    id: 'cited-names',
    label: 'Cited names',
    steps: [['node', 'scripts/check-cited-names.mjs']]
  },
  {
    id: 'reading-list',
    label: 'Every kind of piece says what its ui-craft review reads',
    steps: [['node', 'scripts/check-reading-list.mjs']]
  },
  {
    id: 'release-note',
    label: 'A feat, a fix or a breaking change of a package carries its release note',
    steps: [['node', 'scripts/check-release-note.mjs']]
  },
  {
    id: 'spec-status',
    label: 'No draft spec',
    steps: [['node', 'scripts/check-spec-status.mjs']]
  },
  {
    id: 'spec-integrity',
    label: 'Spec integrity (status, constraints link, no history, checksum)',
    steps: [['node', 'scripts/check-spec-integrity.mjs']]
  },
  {
    id: 'spec-template',
    label: 'Spec template sections',
    steps: [['node', 'scripts/check-spec-template.mjs']]
  },
  { id: 'authoring', label: 'Authoring ratchet', steps: [['node', 'scripts/check-authoring.mjs']] },
  {
    id: 'authoring-docs',
    label: 'Authoring docs ratchet',
    steps: [['node', 'scripts/check-authoring-docs.mjs']]
  },
  {
    id: 'doc-size',
    label: 'Every document an agent reads under its character limit (no baseline)',
    steps: [['node', 'scripts/check-doc-size.mjs']]
  },
  {
    id: 'docs-markdown',
    label: "Docs Markdown: Do / Don't pairs, no task lists",
    steps: [['node', 'scripts/check-docs-markdown.mjs']]
  },
  {
    id: 'tests',
    label: 'Every component has a test',
    steps: [['node', 'scripts/check-tests.mjs']]
  },
  {
    id: 'spec-coverage',
    label: 'Every spec row has a matching test (ratcheted by a baseline)',
    steps: [['node', 'scripts/check-spec-coverage.mjs']]
  },
  {
    id: 'size',
    derived: true,
    inputs: PACKAGE_INPUTS,
    label: 'Bundle budget',
    warnNote:
      'Compare with the base (run this gate there): an entry over only on this branch grew with your change, often because it imports what you changed. List each one in the PR body with its new size; the integrator adds the Budget-raise line.',
    steps: [
      ['node', 'scripts/check-size.mjs'],
      ['node', 'scripts/check-css-size.mjs']
    ]
  },
  {
    id: 'complete',
    label: 'Every component is complete, size budgets only ratchet down',
    steps: [
      ['node', 'scripts/check-complete.mjs'],
      ['node', 'scripts/check-size-ratchet.mjs']
    ]
  },
  {
    id: 'look-alikes',
    inputs: PACKAGE_INPUTS,
    label: 'No new pair of components that do the same job without reusing each other',
    steps: [['node', 'scripts/check-look-alikes.mjs']]
  },
  {
    id: 'duplication',
    inputs: PACKAGE_INPUTS,
    label: 'No copy-pasted code in components or inside a block',
    steps: [['node', 'scripts/check-duplication.mjs']]
  },
  {
    id: 'maintainability',
    inputs: PACKAGE_INPUTS,
    label:
      'No file, script block, function, line, prop or model count over the CODE_QUALITY.md 3.1 limits',
    steps: [['node', 'scripts/check-maintainability.mjs']]
  },
  {
    id: 'assertions',
    label: 'No as never or as unknown as, and the type assertion count does not grow',
    steps: [['node', 'scripts/check-assertions.mjs']]
  },
  {
    id: 'extension',
    label:
      'Extension points (CODE_QUALITY.md 3.5): data-slot, exported props types and context; the baseline only shrinks',
    steps: [['node', 'scripts/check-extension.mjs']]
  },
  {
    id: 'script-order',
    label: '<script setup> sections in the order of component-structure.md (no baseline)',
    steps: [['node', 'scripts/check-script-order.mjs']]
  },
  {
    id: 'slot-reading',
    label: 'No component walks its slot vnodes (CODE_QUALITY.md 3.6); the baseline only shrinks',
    steps: [['node', 'scripts/check-slot-reading.mjs']]
  },
  {
    id: 'contracts',
    label:
      'List data and states, announcer, disabled reason, native elements (CODE_QUALITY.md 3.6 to 3.10); the baseline only shrinks',
    steps: [['node', 'scripts/check-contracts.mjs']]
  },
  {
    id: 'sfc-type-coverage',
    inputs: PACKAGE_INPUTS,
    label:
      'The count of identifiers typed any in component SFC scripts and templates does not grow',
    steps: [['node', 'scripts/check-sfc-type-coverage.mjs']]
  },
  {
    id: 'quality-lint',
    inputs: PACKAGE_INPUTS,
    label:
      'No line over 200 characters and no accessibility lint finding in components, blocks and examples',
    root: true,
    steps: [['pnpm', '--filter', '@aziontech/ui', 'run', 'lint:quality']]
  },
  {
    id: 'hooks',
    label: 'Hook tests',
    steps: [['node', '../../contributing/hooks/test/run.mjs']]
  },
  {
    id: 'toolkit',
    label: 'Toolkit tests: catalog, ESLint plugin, standards, styles',
    steps: [['node', 'scripts/test-toolkit.mjs', '--part', 'checks']]
  },
  {
    id: 'toolkit-cli',
    label: 'Toolkit tests: CLI',
    steps: [['node', 'scripts/test-toolkit.mjs', '--part', 'cli']]
  },
  {
    id: 'toolkit-types',
    label: 'Toolkit tests: blocks, examples and docs snippets type-check in a consumer app',
    steps: [['node', 'scripts/test-toolkit.mjs', '--part', 'types']]
  },
  {
    id: 'packages',
    label: 'MCP, theme and icons package tests, icons manifest',
    root: true,
    steps: [
      ['pnpm', '--filter', '@aziontech/ui-mcp', 'test'],
      ['pnpm', '--filter', '@aziontech/theme', 'test'],
      ['pnpm', '--filter', '@aziontech/icons', 'test'],
      ['pnpm', '--filter', '@aziontech/icons', 'check:manifest']
    ]
  },
  {
    id: 'docs-tests',
    label: 'Docs Markdown pipeline tests',
    root: true,
    steps: [['pnpm', 'test:docs']]
  },
  {
    id: 'stylelint',
    inputs: PACKAGE_INPUTS,
    label: 'Stylelint',
    root: true,
    steps: [['pnpm', 'run', 'lint:ui:style']]
  },
  {
    id: 'lint-canaries',
    label: 'Lint canaries still fail their rule',
    root: true,
    steps: [['node', 'lint-canaries/index.js']]
  },
  {
    id: 'lint',
    inputs: PACKAGE_INPUTS,
    label: 'ESLint on the package source, no warning',
    root: true,
    steps: [['pnpm', 'run', 'lint:ui']]
  },
  {
    id: 'typecheck',
    inputs: TYPECHECK_INPUTS,
    label: 'TypeScript check (vue-tsc on the package and the docs site, tsc on the visual suite)',
    root: true,
    steps: [
      ['pnpm', 'run', 'typecheck:ui'],
      ['pnpm', 'run', 'typecheck:visual'],
      ['pnpm', 'run', 'typecheck:docs']
    ]
  },
  {
    id: 'type-coverage',
    inputs: PACKAGE_INPUTS,
    label: 'Type coverage of the .ts files, at least 95%',
    root: true,
    steps: [['pnpm', 'run', 'check:ui:type-coverage']]
  },
  {
    id: 'ssr',
    inputs: PACKAGE_INPUTS,
    label: 'Server render of every block and example',
    root: true,
    steps: [['pnpm', '--filter', '@aziontech/ui', 'test:ssr']]
  },
  {
    id: 'browser-touched',
    inputs: PACKAGE_INPUTS,
    label:
      'Browser tests of the components and blocks this branch changed against its base (part of the pre-push gates; the full browser and visual suites stay in CI)',
    ci: 'pnpm exec vitest run --shard=${{ matrix.shard }}/4',
    steps: [['node', 'scripts/test-touched.mjs']]
  },
  {
    id: 'types-tests',
    inputs: PACKAGE_INPUTS,
    label: 'Tests TypeScript check',
    root: true,
    steps: [['pnpm', 'run', 'typecheck:ui:tests']]
  },
  {
    id: 'format',
    label: 'Oxfmt check, every workspace',
    root: true,
    steps: [['pnpm', 'run', 'check:format']]
  },
  {
    id: 'unused',
    label: 'No unused file, export or dependency (knip)',
    root: true,
    steps: [['pnpm', 'run', 'check:unused']]
  },
  {
    id: 'versions',
    label: 'One version of each shared dependency, no lockfile duplicate (syncpack, pnpm dedupe)',
    root: true,
    steps: [['pnpm', 'run', 'check:versions']]
  },
  {
    id: 'spelling',
    label: 'No spelling mistake (typos)',
    root: true,
    steps: [['pnpm', 'run', 'check:spelling']]
  },
  {
    id: 'workflows',
    label: 'Workflow linters (actionlint, zizmor)',
    root: true,
    steps: [['npm', 'run', 'check:workflows']]
  },
  {
    id: 'browser',
    inputs: PACKAGE_INPUTS,
    label: 'Vitest browser suite (Chromium), then the load-sensitive suites one at a time',
    alone: true,
    env: { VITEST_SKIP_LOAD_SENSITIVE: '1', VITEST_RETRY: '2' },
    steps: [
      ['pnpm', 'exec', 'vitest', 'run'],
      ['node', 'scripts/test-load-sensitive.mjs']
    ]
  }
]

export const PROFILES = ['branch', 'integration']
export const DEFAULT_PROFILE = 'integration'
export const BRANCH_SKIPPED_GATES = ['browser']
export const DERIVED_GATES = GATES.filter((g) => g.derived).map((g) => g.id)
export const WARN_RESULT = 'warn (settled by pnpm sync:base)'
export const WARN_HINT =
  'settled on the base branch by `pnpm sync:base` after merge; the branch does not commit derived files'

export function profileEnv(env, profile = DEFAULT_PROFILE) {
  return { ...env, GATES_PROFILE: profile }
}

export function markWarning(result, profile = DEFAULT_PROFILE) {
  if (profile !== 'branch' || result.pass || result.cancelled || !result.derived) return result
  return { ...result, warned: true }
}

export function isBlocking(result) {
  return !result.pass && !result.warned && !result.cancelled
}

export function resultText(result) {
  if (result.pass) return result.cached ? 'pass (cached)' : 'pass'
  return result.warned ? WARN_RESULT : '**FAIL**'
}

export const BROWSER_HINT =
  'The browser gate needs Chromium: run `pnpm --filter @aziontech/ui exec playwright install chromium`, or skip it with --no-browser.'

export const GATE_MEMORY_GB = {
  'types-tests': 4,
  typecheck: 4,
  lint: 3,
  'quality-lint': 3,
  toolkit: 2,
  'toolkit-cli': 2,
  'toolkit-types': 4,
  browser: 6,
  'type-coverage': 3,
  'sfc-type-coverage': 3,
  ssr: 2,
  'browser-touched': 3,
  size: 2,
  'docs-tests': 2,
  packages: 2,
  unused: 2,
  duplication: 2
}

export const GATE_SECONDS = {
  'types-tests': 282,
  'toolkit-types': 142,
  'toolkit-cli': 40,
  toolkit: 60,
  browser: 600,
  ssr: 78,
  'browser-touched': 60,
  size: 65,
  typecheck: 64,
  lint: 45,
  'type-coverage': 40,
  'sfc-type-coverage': 40,
  'quality-lint': 40,
  unused: 30,
  'docs-tests': 30,
  packages: 30
}

const GB = 1024 ** 3

export function gateMemory(gate, env = process.env) {
  const base = GATE_MEMORY_GB[gate.id] ?? 1
  if (gate.id !== 'types-tests') return base
  const asked = Number(env.TYPECHECK_TESTS_JOBS)
  return base * (asked > 0 ? asked : totalmem() >= 24 * GB ? 3 : 1)
}

export function defaultConcurrency({
  env = process.env,
  cpus = availableParallelism(),
  memory = totalmem()
} = {}) {
  const jobs = Number(env.GATES_JOBS) || Math.max(1, Math.min(8, Math.floor(cpus / 2)))
  const budget = Number(env.GATES_MEMORY_GB) || Math.max(4, Math.floor((memory / GB) * 0.5))
  return { jobs, memory: budget }
}

export function readTimings(file = GATE_TIMINGS_FILE) {
  try {
    return JSON.parse(readFileSync(file, 'utf8'))
  } catch {
    return {}
  }
}

export function writeTimings(results, file = GATE_TIMINGS_FILE) {
  const timings = readTimings(file)
  for (const r of results) if (!r.cached && r.pass) timings[r.id] = Number(r.seconds.toFixed(1))
  try {
    mkdirSync(dirname(file), { recursive: true })
    writeFileSync(file, JSON.stringify(timings, null, 2) + '\n')
  } catch {
    return
  }
}

export function scheduleOrder(gates, timings = {}) {
  const expected = (g) => timings[g.id] ?? GATE_SECONDS[g.id] ?? 5
  return [...gates].sort((a, b) => expected(b) - expected(a))
}

export async function runPool(gates, { jobs, memory, start, memoryOf = () => 1, bail = false }) {
  const pending = [...gates]
  const results = new Map()
  const running = new Set()
  let used = 0
  let stopped = false
  return new Promise((done) => {
    const fill = () => {
      if (stopped || (!pending.length && !running.size)) {
        if (!running.size) done(results)
        return
      }
      while (running.size < jobs && pending.length) {
        const index = pending.findIndex((g) => used + memoryOf(g) <= memory || !running.size)
        if (index < 0) break
        const [gate] = pending.splice(index, 1)
        const cost = memoryOf(gate)
        used += cost
        const task = start(gate)
        running.add(task)
        task.promise.then((result) => {
          running.delete(task)
          used -= cost
          results.set(gate.id, result)
          if (isBlocking(result) && bail && !stopped) {
            stopped = true
            pending.length = 0
            for (const other of running) other.cancel()
          }
          fill()
        })
      }
    }
    fill()
  })
}

export function parseGateArgs(argv) {
  const opts = {
    only: null,
    bail: false,
    json: false,
    full: false,
    noCache: false,
    jobs: null,
    browser: true,
    profile: DEFAULT_PROFILE
  }
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i]
    if (arg === '--') continue
    if (arg === '--bail') opts.bail = true
    else if (arg === '--full') opts.full = true
    else if (arg === '--json') opts.json = true
    else if (arg === '--no-cache') opts.noCache = true
    else if (arg === '--no-browser') opts.browser = false
    else if (arg === '--serial') opts.jobs = 1
    else if (arg === '--profile' || arg.startsWith('--profile=')) {
      const value = arg === '--profile' ? argv[++i] : arg.slice(10)
      if (!PROFILES.includes(value))
        throw new Error(`invalid --profile: ${value} (use ${PROFILES.join(' or ')})`)
      opts.profile = value
    } else if (arg === '--jobs' || arg.startsWith('--jobs=')) {
      const value = arg === '--jobs' ? argv[++i] : arg.slice(7)
      opts.jobs = Number(value)
      if (!Number.isInteger(opts.jobs) || opts.jobs < 1) throw new Error(`invalid --jobs: ${value}`)
    } else if (arg === '--only') opts.only = (argv[++i] ?? '').split(',').filter(Boolean)
    else if (arg.startsWith('--only=')) opts.only = arg.slice(7).split(',').filter(Boolean)
    else throw new Error(`unknown argument: ${arg}`)
  }
  const unknown = (opts.only ?? []).filter((id) => !GATES.some((g) => g.id === id))
  if (unknown.length) throw new Error(`unknown gate(s): ${unknown.join(', ')}`)
  if (!opts.browser && opts.only?.includes('browser'))
    throw new Error('--no-browser and --only browser contradict each other')
  if (opts.profile === 'branch') {
    const skipped = (opts.only ?? []).filter((id) => BRANCH_SKIPPED_GATES.includes(id))
    if (skipped.length)
      throw new Error(`--profile branch skips ${skipped.join(', ')}; drop it from --only`)
  }
  return opts
}

export const SIX_ZERO_TITLE = 'feat(ui)!: release Azion UI 6.0, the clean break'

function openPrTitle() {
  const res = spawnSync('gh', ['pr', 'view', '--json', 'title', '--jq', '.title'], {
    cwd: ROOT,
    encoding: 'utf8',
    timeout: 15000
  })
  return res.status === 0 ? res.stdout.trim() : ''
}

export function resolvePrTitle({ env = process.env, prTitle = openPrTitle, pkg } = {}) {
  if (env.PR_TITLE) return { title: env.PR_TITLE, source: 'PR_TITLE' }
  if (env.GATES_PR_TITLE) return { title: env.GATES_PR_TITLE, source: 'GATES_PR_TITLE' }
  const open = prTitle()
  if (open) return { title: open, source: 'the open pull request' }
  const manifest = pkg ?? JSON.parse(readFileSync(resolve(PKG, 'package.json'), 'utf8'))
  const major = Number.parseInt(String(manifest.version ?? '').split('.')[0], 10)
  if (manifest.name === '@aziontech/ui' && major < 6) {
    return { title: SIX_ZERO_TITLE, source: 'the unreleased 6.0 line' }
  }
  return { title: '', source: 'none' }
}

function writeGateLog(gate, output) {
  try {
    mkdirSync(GATE_LOG_DIR, { recursive: true })
    writeFileSync(resolve(GATE_LOG_DIR, `${gate.id}.log`), output)
  } catch {
    return
  }
}

function runGate(gate, env) {
  const result = runGateSteps(gate, env)
  writeGateLog(gate, result.output)
  return result
}

function runGateSteps(gate, env) {
  const started = Date.now()
  let output = ''
  for (const [cmd, ...args] of gate.steps) {
    const res = spawnSync(cmd, args, {
      cwd: gate.root ? ROOT : PKG,
      env: gate.env ? { ...env, ...gate.env } : env,
      encoding: 'utf8',
      maxBuffer: 64 * 1024 * 1024
    })
    output += `${res.stdout ?? ''}${res.stderr ?? ''}`
    if (res.error) output += `\n${cmd} ${args.join(' ')}: ${res.error.message}\n`
    else if (res.signal) output += `\n${cmd} ${args.join(' ')}: killed by ${res.signal}\n`
    if (res.status !== 0) {
      return { ...gate, pass: false, seconds: (Date.now() - started) / 1000, output }
    }
  }
  return { ...gate, pass: true, seconds: (Date.now() - started) / 1000, output }
}

export function formatTable(results) {
  const rows = results.map(
    (r) =>
      `| ${r.label} | \`${r.steps.map((s) => s.join(' ')).join(' && ')}\` | ${resultText(r)} | ${r.seconds.toFixed(1)} s |`
  )
  const failed = results.filter((r) => !r.pass).length
  const warned = results.filter((r) => !r.pass && r.warned).length
  const summary = `${results.length - failed} of ${results.length} gates passed.`
  return [
    '| Gate | Command (in packages/ui, or the repo root for root gates) | Result | Time |',
    '| --- | --- | --- | --- |',
    ...rows,
    '',
    warned ? `${summary} ${warned} derived gate(s) warned: ${WARN_HINT}.` : summary
  ].join('\n')
}

export function failureReport(result, { full = false, logDir = GATE_LOG_DIR } = {}) {
  const lines = result.output.trim().split('\n')
  let log = ''
  try {
    mkdirSync(logDir, { recursive: true })
    log = resolve(logDir, `${result.id}.log`)
    writeFileSync(log, result.output)
  } catch {
    log = ''
  }
  const shown = full ? lines : lines.slice(-40)
  const mark = result.warned ? '⚠' : '✖'
  const head =
    full || lines.length <= 40
      ? `${mark} ${result.label} output:`
      : `${mark} ${result.label} output (last 40 of ${lines.length} lines; --full prints all):`
  const warn = result.warned
    ? [
        `${mark} Warning only, not a failure: ${WARN_HINT}.`,
        ...(result.warnNote ? [result.warnNote] : [])
      ]
    : []
  return [head, ...shown, ...warn, ...(log ? [`Full output: ${log}`] : [])].join('\n') + '\n'
}

export function ensureIconsBuild({
  built = () => existsSync(ICONS_BUILD),
  build = () =>
    spawnSync('pnpm', ['--filter', '@aziontech/icons', 'run', 'build'], {
      cwd: ROOT,
      encoding: 'utf8',
      maxBuffer: 64 * 1024 * 1024
    }),
  log = (line) => process.stderr.write(line)
} = {}) {
  if (built()) return { ok: true, built: false }
  log('… Building @aziontech/icons (its dist is missing)\n')
  const res = build()
  if (res.status === 0 && built()) return { ok: true, built: true }
  return { ok: false, built: false, message: ICONS_HINT }
}

export function startGate(gate, env) {
  const started = Date.now()
  let child = null
  let cancelled = false
  let output = ''
  const finish = (pass) => ({
    ...gate,
    pass,
    cancelled,
    seconds: (Date.now() - started) / 1000,
    output
  })
  const step = ([cmd, ...args]) =>
    new Promise((resolveStep) => {
      child = spawn(cmd, args, {
        cwd: gate.root ? ROOT : PKG,
        env: gate.env ? { ...env, ...gate.env } : env,
        detached: process.platform !== 'win32',
        stdio: ['ignore', 'pipe', 'pipe']
      })
      child.stdout.setEncoding('utf8').on('data', (chunk) => (output += chunk))
      child.stderr.setEncoding('utf8').on('data', (chunk) => (output += chunk))
      child.on('error', (error) => {
        output += `\n${cmd} ${args.join(' ')}: ${error.message}\n`
        resolveStep(false)
      })
      child.on('close', (code, signal) => {
        if (signal) output += `\n${cmd} ${args.join(' ')}: killed by ${signal}\n`
        resolveStep(code === 0)
      })
    })
  const promise = (async () => {
    for (const command of gate.steps) {
      if (cancelled || !(await step(command))) return finish(false)
    }
    return finish(true)
  })()
  const cancel = () => {
    cancelled = true
    if (!child || child.exitCode !== null) return
    try {
      process.kill(-child.pid, 'SIGTERM')
    } catch {
      child.kill('SIGTERM')
    }
  }
  return { promise, cancel }
}

export async function runGates(opts) {
  const icons = ensureIconsBuild({ log: opts.json ? () => {} : undefined })
  if (!icons.ok) {
    process.stderr.write(`gates: ${icons.message}\n`)
    process.exit(2)
  }
  const pr = resolvePrTitle()
  const profile = opts.profile ?? DEFAULT_PROFILE
  const env = profileEnv(pr.title ? { ...process.env, PR_TITLE: pr.title } : process.env, profile)
  const say = (line) => opts.json || process.stderr.write(line)
  say(`PR title (${pr.source}): ${pr.title || '(none)'}\n`)
  say(
    profile === 'branch'
      ? `Profile branch: the full browser suite is skipped, derived gates only warn (${WARN_HINT})\n`
      : 'Profile integration: every gate blocks\n'
  )
  const selected = selectGates(opts)
  const cache = cacheEnabled({ noCache: opts.noCache }) ? gateCache(env) : null
  const keys = cache ? cache.keys(selected) : new Map()
  const done = new Map()
  const toRun = []
  for (const gate of selected) {
    if (cache?.hit(gate, keys)) {
      say(`… ${gate.label} (cached: inputs unchanged)\n`)
      done.set(gate.id, { ...gate, pass: true, cached: true, seconds: 0, output: '' })
    } else toRun.push(gate)
  }
  const limits = defaultConcurrency({ env })
  const jobs = opts.jobs ?? limits.jobs
  const pooled = toRun.filter((g) => !g.alone)
  const alone = toRun.filter((g) => g.alone)
  say(`Running ${pooled.length} gate(s), ${jobs} at a time within ${limits.memory} GB\n`)
  const announce = (gate) => {
    say(`… ${gate.label}\n`)
    const task = startGate(gate, env)
    const promise = task.promise.then((raw) => {
      const r = markWarning(raw, profile)
      if (!r.cancelled) {
        const mark = r.pass ? '✓' : r.warned ? '⚠' : '✖'
        const note = r.warned ? `, ${WARN_RESULT}` : ''
        say(`${mark} ${gate.label} (${r.seconds.toFixed(1)} s${note})\n`)
      }
      return r
    })
    return { promise, cancel: task.cancel }
  }
  const poolStarted = performance.now()
  const ran = await runPool(scheduleOrder(pooled, readTimings()), {
    jobs,
    memory: limits.memory,
    bail: opts.bail,
    memoryOf: (gate) => gateMemory(gate, env),
    start: announce
  })
  const poolSeconds = (performance.now() - poolStarted) / 1000
  for (const gate of alone) {
    if (opts.bail && [...ran.values()].some(isBlocking)) break
    say(`Running ${gate.id} alone, after the other gates\n`)
    const result = await announce(gate).promise
    if (!result.pass && /Executable doesn't exist|playwright install/i.test(result.output)) {
      result.output += `\n${BROWSER_HINT}\n`
    }
    ran.set(gate.id, result)
  }
  for (const [id, result] of ran) {
    if (result.cancelled) continue
    writeGateLog(result, result.output)
    done.set(id, result)
  }
  const results = selected.filter((g) => done.has(g.id)).map((g) => done.get(g.id))
  cache?.settle(results, keys)
  writeTimings(results)
  return { results, poolSeconds }
}

export function selectGates(opts) {
  return GATES.filter(
    (g) =>
      (!opts.only || opts.only.includes(g.id)) &&
      (opts.browser !== false || g.id !== 'browser') &&
      (opts.profile !== 'branch' || !BRANCH_SKIPPED_GATES.includes(g.id))
  )
}

export const POOLED_GATES = GATES.filter((g) => !g.alone)

function announcedRun(gate, env, opts, note = '') {
  if (!opts.json) process.stderr.write(`… ${gate.label}${note}\n`)
  return runGate(gate, env)
}

export function gateCache(env, { root = ROOT, file = GATE_CACHE_FILE } = {}) {
  const facts = { ...globalFacts(root, env), profile: env.GATES_PROFILE ?? DEFAULT_PROFILE }
  const store = openCache(file)
  const keyOf = (gate) => gateKey(gate, fingerprintFiles(root), facts)
  const keysFor = (gates) => {
    const files = fingerprintFiles(root)
    return new Map(gates.map((gate) => [gate.id, gateKey(gate, files, facts)]))
  }
  return {
    run(gate, opts) {
      const key = keyOf(gate)
      if (store.hit(gate.id, key)) {
        if (!opts.json) process.stderr.write(`… ${gate.label} (cached: inputs unchanged)\n`)
        return { ...gate, pass: true, cached: true, seconds: 0, output: '' }
      }
      const result = announcedRun(gate, env, opts)
      if (result.pass && keyOf(gate) === key) store.store(gate.id, key)
      else store.drop(gate.id)
      return result
    },
    keys: keysFor,
    hit: (gate, keys) => store.hit(gate.id, keys.get(gate.id)),
    settle(results, keys) {
      const after = keysFor(results)
      for (const result of results) {
        if (result.cached) continue
        if (result.pass && after.get(result.id) === keys.get(result.id)) {
          store.store(result.id, keys.get(result.id))
        } else store.drop(result.id)
      }
    }
  }
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  let opts
  try {
    opts = parseGateArgs(process.argv.slice(2))
  } catch (e) {
    process.stderr.write(
      `gates: ${e.message}\nusage: run-gates.mjs [--profile branch|integration] [--only id,id] [--no-browser] [--bail] [--full] [--json] [--no-cache] [--jobs n | --serial]\n`
    )
    process.exit(2)
  }
  const startFactor = hostFactor()
  const { results, poolSeconds } = await runGates(opts)
  const pooledResults = results.filter((r) => !r.alone)
  const fullRun =
    !opts.only &&
    !opts.bail &&
    opts.jobs === null &&
    pooledResults.length === POOLED_GATES.length &&
    pooledResults.every((r) => !r.cached)
  const totalProblem = fullRun
    ? timeProblem('gates-total', poolSeconds, { factor: Math.max(startFactor, hostFactor()) })
    : null
  if (totalProblem) process.stderr.write(`\n[budget] ${totalProblem}\n`)
  else if (fullRun)
    process.stderr.write(
      `\n[budget] the gates took ${poolSeconds.toFixed(0)} s, within ${budget('times', 'gates-total').limit} s\n`
    )
  for (const r of results.filter((r) => r.alone && !r.cached))
    process.stderr.write(
      `[budget] ${r.id} ran alone after them in ${r.seconds.toFixed(0)} s, outside gates-total\n`
    )
  const failed = results.filter(isBlocking)
  const warned = results.filter((r) => !r.pass && r.warned)
  if (opts.json) {
    process.stdout.write(
      JSON.stringify(
        results.map(({ id, label, pass, warned: warn, cached, seconds }) => ({
          id,
          label,
          pass,
          warned: Boolean(warn),
          cached: Boolean(cached),
          seconds,
          log: cached ? null : resolve(GATE_LOG_DIR, `${id}.log`)
        })),
        null,
        2
      ) + '\n'
    )
  } else {
    for (const r of [...warned, ...failed]) {
      process.stderr.write(`\n${failureReport(r, { full: opts.full })}`)
    }
    process.stdout.write(`\n${formatTable(results)}\n`)
  }
  process.exit(failed.length || totalProblem ? 1 : 0)
}
