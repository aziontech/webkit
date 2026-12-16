#!/usr/bin/env node
import { spawnSync } from 'node:child_process'
import { existsSync } from 'node:fs'
import { createRequire } from 'node:module'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'

import { nodeCommand, packageBin } from './lib/package-bin.mjs'

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const UI = join(ROOT, 'packages/ui')
const VISUAL = join(ROOT, 'apps/visual')
const DOCS_DIST = join(ROOT, 'apps/docs/dist/index.html')

export const ENGINES = {
  chromium: {
    browser: 'chromium',
    components: false,
    projects: ['desktop-chromium', 'phone-chromium', 'tablet-chromium']
  },
  edge: { browser: 'msedge', components: false, projects: ['desktop-edge'] },
  firefox: { browser: 'firefox', components: true, projects: ['desktop-firefox'] },
  webkit: {
    browser: 'webkit',
    components: true,
    projects: ['desktop-webkit', 'phone-webkit', 'tablet-webkit']
  }
}

export const SUITES = ['components', 'pages']

const EDGE_PATHS = {
  linux: ['/opt/microsoft/msedge/msedge'],
  darwin: ['/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge'],
  win32: [
    'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
    'C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe'
  ]
}

const USAGE = `usage: pnpm test:engines [--engine chromium,edge,firefox,webkit] [--suite components,pages]
                         [--scope first|all] [--install] [--build] [--dry-run]

Runs what .github/workflows/cross-browser.yml runs, one engine at a time:
  components  the Vitest browser suite on Firefox and WebKit (vitest.matrix.config.ts), then its
              load-sensitive suites one file at a time; --engine chromium adds a Chromium run
  pages       apps/visual/tests/engines.spec.ts on the built docs site, every project of the engine
              (desktop, phone and tablet profiles)
  --scope first   the page suite opens only the first example of each component (ENGINES_SCOPE)
  --install       installs the missing Playwright browsers first
  --build         builds the docs site first when apps/docs/dist is missing`

const list = (value) =>
  String(value ?? '')
    .split(',')
    .map((part) => part.trim())
    .filter(Boolean)

export function parseEngineArgs(argv) {
  const opts = {
    engines: Object.keys(ENGINES),
    suites: [...SUITES],
    scope: null,
    install: false,
    build: false,
    dryRun: false,
    help: false
  }
  const value = (arg, i) =>
    arg.includes('=') ? [arg.slice(arg.indexOf('=') + 1), i] : [argv[i + 1], i + 1]
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i]
    if (arg === '--') continue
    if (arg === '--help' || arg === '-h') opts.help = true
    else if (arg === '--install') opts.install = true
    else if (arg === '--build') opts.build = true
    else if (arg === '--dry-run') opts.dryRun = true
    else if (arg === '--engine' || arg.startsWith('--engine=')) {
      let raw
      ;[raw, i] = value(arg, i)
      opts.engines = list(raw)
    } else if (arg === '--suite' || arg.startsWith('--suite=')) {
      let raw
      ;[raw, i] = value(arg, i)
      opts.suites = list(raw)
    } else if (arg === '--scope' || arg.startsWith('--scope=')) {
      ;[opts.scope, i] = value(arg, i)
    } else throw new Error(`unknown argument: ${arg}`)
  }
  const badEngine = opts.engines.filter((engine) => !ENGINES[engine])
  if (badEngine.length || !opts.engines.length)
    throw new Error(
      `--engine takes ${Object.keys(ENGINES).join(', ')}; got ${badEngine.join(', ') || 'nothing'}`
    )
  const badSuite = opts.suites.filter((suite) => !SUITES.includes(suite))
  if (badSuite.length || !opts.suites.length)
    throw new Error(`--suite takes ${SUITES.join(', ')}; got ${badSuite.join(', ') || 'nothing'}`)
  if (opts.scope !== null && !['first', 'all'].includes(opts.scope))
    throw new Error(`--scope takes first or all; got ${opts.scope}`)
  return opts
}

export function planRuns(opts) {
  const explicit = (engine) =>
    opts.engines.length < Object.keys(ENGINES).length && opts.engines.includes(engine)
  const runs = []
  for (const engine of opts.engines) {
    const { browser, components, projects } = ENGINES[engine]
    if (
      opts.suites.includes('components') &&
      (components || (engine === 'chromium' && explicit(engine)))
    ) {
      const env = { BROWSER: browser }
      runs.push({
        engine,
        browser,
        suite: 'components',
        label: `components on ${engine}`,
        steps: [
          {
            cwd: UI,
            command: nodeCommand('vitest', ['run', '--config', 'vitest.matrix.config.ts'], {
              from: UI
            }),
            env: { ...env, VITEST_SKIP_LOAD_SENSITIVE: '1' }
          },
          {
            cwd: UI,
            command: nodeCommand('node', [
              'scripts/test-load-sensitive.mjs',
              '--config',
              'vitest.matrix.config.ts'
            ]),
            env: { ...env, VITEST_SKIP_LOAD_SENSITIVE: '' }
          }
        ]
      })
    }
    if (opts.suites.includes('pages')) {
      const cli = packageBin('@playwright/test', { from: VISUAL, bin: 'playwright' })
      const args = [
        'test',
        '-c',
        'playwright.engines.config.ts',
        ...projects.map((p) => `--project=${p}`)
      ]
      runs.push({
        engine,
        browser,
        suite: 'pages',
        label: `pages on ${engine} (${projects.join(', ')})`,
        steps: [
          {
            cwd: VISUAL,
            command: cli ? [process.execPath, [cli, ...args]] : ['playwright', args],
            env: opts.scope ? { ENGINES_SCOPE: opts.scope } : {}
          }
        ]
      })
    }
  }
  return runs
}

function playwrightModule() {
  try {
    return createRequire(join(UI, 'package.json'))('playwright')
  } catch {
    return null
  }
}

export function browserInstalled(
  browser,
  { platform = process.platform, exists = existsSync, pw = playwrightModule() } = {}
) {
  if (browser === 'msedge') return (EDGE_PATHS[platform] ?? []).some((path) => exists(path))
  const type = pw?.[browser]
  if (!type) return false
  try {
    return exists(type.executablePath())
  } catch {
    return false
  }
}

function installCommand(browsers) {
  const cli = packageBin('playwright', { from: UI })
  return cli
    ? [process.execPath, [cli, 'install', ...browsers]]
    : ['playwright', ['install', ...browsers]]
}

const installHint = (browsers) =>
  [
    `  pnpm test:engines --install          (or: pnpm --filter @aziontech/ui exec playwright install ${browsers.join(' ')})`,
    '  On Linux the browsers also need system libraries: sudo pnpm --filter @aziontech/ui exec playwright install-deps',
    ...(browsers.includes('msedge')
      ? [
          '  Edge is a system install: pnpm --filter @aziontech/ui exec playwright install msedge (asks for sudo on Linux)'
        ]
      : [])
  ].join('\n')

function run(step) {
  const [file, args] = step.command
  const result = spawnSync(file, args, {
    cwd: step.cwd,
    stdio: 'inherit',
    env: { ...process.env, ...step.env }
  })
  if (result.error) console.error(`test:engines: ${file}: ${result.error.message}`)
  return result.status === 0
}

function pnpmCommand(args) {
  const entry = process.env.npm_execpath ?? ''
  return /pnpm\.c?js$/.test(entry) ? [process.execPath, [entry, ...args]] : ['pnpm', args]
}

const seconds = (start) => (performance.now() - start) / 1000

export function formatSummary(results) {
  const width = Math.max(...results.map((r) => r.label.length), 10)
  const lines = results.map(
    (r) =>
      `${r.status === 'pass' ? '✓' : r.status === 'fail' ? '✖' : '–'} ${r.label.padEnd(width)}  ${r.status.padEnd(7)} ${r.seconds ? `${r.seconds.toFixed(0)} s` : ''}${r.note ? `  ${r.note}` : ''}`
  )
  const planned = results.filter((r) => r.status === 'planned').length
  const passed = results.filter((r) => r.status === 'pass').length
  const total = planned
    ? `${planned} of ${results.length} runs would start (dry run).`
    : `${passed} of ${results.length} runs passed.`
  return ['', 'Cross-browser summary', ...lines, '', total].join('\n')
}

function main(argv) {
  let opts
  try {
    opts = parseEngineArgs(argv)
  } catch (error) {
    console.error(`test:engines: ${error.message}\n\n${USAGE}`)
    return 2
  }
  if (opts.help) {
    console.log(USAGE)
    return 0
  }
  const runs = planRuns(opts)
  const needed = [...new Set(runs.map((r) => r.browser))]
  let missing = needed.filter((browser) => !browserInstalled(browser))
  if (missing.length && opts.install && !opts.dryRun) {
    const managed = missing.filter((browser) => browser !== 'msedge')
    if (managed.length) {
      console.log(`… Installing ${managed.join(', ')}`)
      run({ cwd: UI, command: installCommand(managed), env: {} })
    }
    if (missing.includes('msedge')) {
      console.log('… Installing msedge')
      run({ cwd: UI, command: installCommand(['msedge']), env: {} })
    }
    missing = needed.filter((browser) => !browserInstalled(browser))
  }
  if (missing.length)
    console.error(`test:engines: not installed: ${missing.join(', ')}\n${installHint(missing)}\n`)

  const needsSite = runs.some((r) => r.suite === 'pages')
  let siteReady = existsSync(DOCS_DIST)
  if (needsSite && !siteReady && opts.build && !opts.dryRun) {
    console.log('… Building the docs site (pnpm build:docs)')
    siteReady =
      run({ cwd: ROOT, command: pnpmCommand(['build:docs']), env: {} }) && existsSync(DOCS_DIST)
  }
  if (needsSite && !siteReady)
    console.error(
      'test:engines: the page suite needs the built docs site: run pnpm build:docs, or pass --build\n'
    )

  const results = []
  for (const r of runs) {
    const skip = missing.includes(r.browser)
      ? `${r.browser} is not installed`
      : r.suite === 'pages' && !siteReady
        ? 'apps/docs/dist is missing'
        : ''
    if (skip || opts.dryRun) {
      if (opts.dryRun)
        for (const step of r.steps)
          console.log(
            `[dry run] ${r.label}: (cd ${step.cwd}) ${[step.command[0], ...step.command[1]].join(' ')}`
          )
      results.push({
        label: r.label,
        status: opts.dryRun && !skip ? 'planned' : 'not run',
        seconds: 0,
        note: skip
      })
      continue
    }
    console.log(`\n… ${r.label}`)
    const start = performance.now()
    const pass = r.steps.every((step) => run(step))
    results.push({
      label: r.label,
      status: pass ? 'pass' : 'fail',
      seconds: seconds(start),
      note: ''
    })
  }
  console.log(formatSummary(results))
  if (opts.dryRun) return 0
  return results.every((r) => r.status === 'pass') ? 0 : 1
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href)
  process.exit(main(process.argv.slice(2)))
