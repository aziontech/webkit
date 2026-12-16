#!/usr/bin/env node

import { spawnSync } from 'node:child_process'
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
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
const ICONS_BUILD = resolve(ROOT, 'packages/icons/dist/index.css')
export const ICONS_HINT =
  'The icons package is not built: run `pnpm build:icons` at the repo root, then the gates again.'

export const GATES = [
  {
    id: 'catalog',
    label: 'Catalog in sync',
    steps: [['node', 'scripts/build-catalog.mjs', '--check']]
  },
  {
    id: 'llms',
    label: 'llms.txt and Markdown pages in sync',
    steps: [['node', 'scripts/build-llms.mjs', '--check']]
  },
  {
    id: 'js-dts',
    label: 'Declarations for runtime .js modules in sync',
    steps: [['node', 'scripts/build-js-dts.mjs', '--check']]
  },
  {
    id: 'exports',
    label: 'Every source export declares types',
    steps: [['node', 'scripts/build-exports.mjs', '--check']]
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
    id: 'spec-status',
    label: 'No draft spec',
    steps: [['node', 'scripts/check-spec-status.mjs']]
  },
  {
    id: 'spec-integrity',
    label: 'Spec integrity (status, checksum)',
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
    inputs: PACKAGE_INPUTS,
    label: 'Bundle budget',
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
    label: 'Toolkit tests',
    steps: [['node', '--test', 'test/**/*.test.mjs']]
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
    label: 'TypeScript check (vue-tsc on the package, tsc on the visual suite)',
    root: true,
    steps: [
      ['pnpm', 'run', 'typecheck:ui'],
      ['pnpm', 'run', 'typecheck:visual']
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
  }
]

export function parseGateArgs(argv) {
  const opts = { only: null, bail: false, json: false, full: false, noCache: false }
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i]
    if (arg === '--') continue
    if (arg === '--bail') opts.bail = true
    else if (arg === '--full') opts.full = true
    else if (arg === '--json') opts.json = true
    else if (arg === '--no-cache') opts.noCache = true
    else if (arg === '--only') opts.only = (argv[++i] ?? '').split(',').filter(Boolean)
    else if (arg.startsWith('--only=')) opts.only = arg.slice(7).split(',').filter(Boolean)
    else throw new Error(`unknown argument: ${arg}`)
  }
  const unknown = (opts.only ?? []).filter((id) => !GATES.some((g) => g.id === id))
  if (unknown.length) throw new Error(`unknown gate(s): ${unknown.join(', ')}`)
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
      env,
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
      `| ${r.label} | \`${r.steps.map((s) => s.join(' ')).join(' && ')}\` | ${r.pass ? (r.cached ? 'pass (cached)' : 'pass') : '**FAIL**'} | ${r.seconds.toFixed(1)} s |`
  )
  const failed = results.filter((r) => !r.pass).length
  return [
    '| Gate | Command (in packages/ui, or the repo root for root gates) | Result | Time |',
    '| --- | --- | --- | --- |',
    ...rows,
    '',
    `${results.length - failed} of ${results.length} gates passed.`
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
  const head =
    full || lines.length <= 40
      ? `✖ ${result.label} output:`
      : `✖ ${result.label} output (last 40 of ${lines.length} lines; --full prints all):`
  return [head, ...shown, ...(log ? [`Full output: ${log}`] : [])].join('\n') + '\n'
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

export function runGates(opts) {
  const results = []
  const icons = ensureIconsBuild({ log: opts.json ? () => {} : undefined })
  if (!icons.ok) {
    process.stderr.write(`gates: ${icons.message}\n`)
    process.exit(2)
  }
  const pr = resolvePrTitle()
  const env = pr.title ? { ...process.env, PR_TITLE: pr.title } : process.env
  if (!opts.json) process.stderr.write(`PR title (${pr.source}): ${pr.title || '(none)'}\n`)
  const cache = cacheEnabled({ noCache: opts.noCache }) ? gateCache(env) : null
  for (const gate of GATES) {
    if (opts.only && !opts.only.includes(gate.id)) continue
    const result = cache ? cache.run(gate, opts) : announcedRun(gate, env, opts)
    results.push(result)
    if (!result.pass && opts.bail) break
  }
  return results
}

function announcedRun(gate, env, opts, note = '') {
  if (!opts.json) process.stderr.write(`… ${gate.label}${note}\n`)
  return runGate(gate, env)
}

export function gateCache(env, { root = ROOT, file = GATE_CACHE_FILE } = {}) {
  const facts = globalFacts(root, env)
  const store = openCache(file)
  const keyOf = (gate) => gateKey(gate, fingerprintFiles(root), facts)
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
    }
  }
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  let opts
  try {
    opts = parseGateArgs(process.argv.slice(2))
  } catch (e) {
    process.stderr.write(
      `gates: ${e.message}\nusage: run-gates.mjs [--only id,id] [--bail] [--full] [--json] [--no-cache]\n`
    )
    process.exit(2)
  }
  const startFactor = hostFactor()
  const started = performance.now()
  const results = runGates(opts)
  const totalSeconds = (performance.now() - started) / 1000
  const fullRun = !opts.only && !opts.bail && results.every((r) => !r.cached)
  const totalProblem =
    fullRun && results.length === GATES.length
      ? timeProblem('gates-total', totalSeconds, {
          factor: Math.max(startFactor, hostFactor())
        })
      : null
  if (totalProblem) process.stderr.write(`\n[budget] ${totalProblem}\n`)
  else if (fullRun)
    process.stderr.write(
      `\n[budget] the gates took ${totalSeconds.toFixed(0)} s, within ${budget('times', 'gates-total').limit} s\n`
    )
  const failed = results.filter((r) => !r.pass)
  if (opts.json) {
    process.stdout.write(
      JSON.stringify(
        results.map(({ id, label, pass, cached, seconds }) => ({
          id,
          label,
          pass,
          cached: Boolean(cached),
          seconds,
          log: cached ? null : resolve(GATE_LOG_DIR, `${id}.log`)
        })),
        null,
        2
      ) + '\n'
    )
  } else {
    for (const r of failed) {
      process.stderr.write(`\n${failureReport(r, { full: opts.full })}`)
    }
    process.stdout.write(`\n${formatTable(results)}\n`)
  }
  process.exit(failed.length || totalProblem ? 1 : 0)
}
