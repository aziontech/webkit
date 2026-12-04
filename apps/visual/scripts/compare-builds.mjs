#!/usr/bin/env node

import { execFileSync } from 'node:child_process'
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { homedir } from 'node:os'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { parseArgs } from 'node:util'

import { chromium } from '@playwright/test'

import { serve } from '../../docs/scripts/serve.mjs'

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '../../..')
const NOW = new Date('2026-11-10T12:00:00Z')

const MODES = [
  { name: 'light', theme: 'light', width: 1280, dir: 'ltr' },
  { name: 'dark', theme: 'dark', width: 1280, dir: 'ltr' },
  { name: 'phone', theme: 'light', width: 390, dir: 'ltr' },
  { name: 'rtl', theme: 'light', width: 1280, dir: 'rtl' }
]

const { values } = parseArgs({
  options: {
    base: { type: 'string', default: 'origin/main' },
    'base-dist': { type: 'string' },
    'head-dist': { type: 'string' },
    build: { type: 'boolean', default: false },
    components: { type: 'string', default: '' },
    modes: { type: 'string', default: MODES.map((mode) => mode.name).join(',') },
    out: { type: 'string', default: join(ROOT, 'node_modules/.cache/compare-builds/report') },
    'base-tree': { type: 'string', default: join(homedir(), '.cache/azion-ui-compare') },
    workers: { type: 'string', default: '4' }
  }
})

const git = (...args) => execFileSync('git', args, { cwd: ROOT, encoding: 'utf8' }).trim()
const run = (cwd, command, args) =>
  execFileSync(command, args, {
    cwd,
    stdio: 'inherit',
    env: { ...process.env, PNPM_CONFIG_VERIFY_DEPS_BEFORE_RUN: 'false', CI: '' }
  })

function touchedComponents(base) {
  const names = new Set()
  for (const path of git('diff', '--name-only', `${base}...HEAD`).split('\n')) {
    const component = path.match(/^packages\/ui\/src\/components\/[^/]+\/([^/]+)\//)
    const example = path.match(/^packages\/ui\/examples\/([^/]+)\//)
    const name = component?.[1] ?? example?.[1]
    if (name) names.add(name)
  }
  return [...names].sort()
}

function examplesOf(component, sha) {
  const path = `packages/ui/examples/${component}/examples.json`
  let text = null
  if (sha) {
    try {
      text = execFileSync('git', ['show', `${sha}:${path}`], {
        cwd: ROOT,
        encoding: 'utf8',
        stdio: ['ignore', 'pipe', 'ignore']
      })
    } catch {
      text = null
    }
  } else if (existsSync(join(ROOT, path))) {
    text = readFileSync(join(ROOT, path), 'utf8')
  }
  if (!text) return []
  const { examples = [] } = JSON.parse(text)
  return examples.map((example) => example.file.replace(/\.vue$/, ''))
}

function baseTree(sha) {
  const tree = join(resolve(values['base-tree']), sha)
  if (tree.split('/').includes('node_modules')) {
    throw new Error(`--base-tree ${tree} is under node_modules; the docs CSS skips those sources`)
  }
  if (!existsSync(join(tree, 'package.json'))) {
    rmSync(tree, { recursive: true, force: true })
    git('worktree', 'add', '--detach', tree, sha)
  }
  return tree
}

function buildDocs(tree) {
  if (!existsSync(join(tree, 'node_modules'))) {
    run(tree, 'pnpm', ['install', '--frozen-lockfile', '--prefer-offline'])
  }
  run(tree, 'pnpm', ['build:docs'])
  return join(tree, 'apps/docs/dist')
}

function distFor(side, sha) {
  const given = values[`${side}-dist`]
  if (given) return resolve(given)
  if (side === 'head') {
    if (values.build) return buildDocs(ROOT)
    return join(ROOT, 'apps/docs/dist')
  }
  const tree = baseTree(sha)
  const dist = join(tree, 'apps/docs/dist')
  return existsSync(join(dist, 'index.html')) && !values.build ? dist : buildDocs(tree)
}

async function capture(browser, url, mode) {
  const context = await browser.newContext({
    viewport: { width: mode.width, height: mode.width < 600 ? 844 : 900 },
    colorScheme: mode.theme,
    reducedMotion: 'reduce',
    locale: 'en-US',
    timezoneId: 'UTC'
  })
  await context.route(
    (target) => target.hostname !== '127.0.0.1',
    (route) => route.abort()
  )
  await context.addInitScript(
    ({ theme, dir }) => {
      try {
        localStorage.setItem('azion-ui-docs:theme', theme)
        localStorage.setItem('azion-ui-docs:dir', dir)
      } catch {}
    },
    { theme: mode.theme, dir: mode.dir }
  )
  const page = await context.newPage()
  await page.clock.install({ time: NOW })
  const params = new URLSearchParams({ theme: mode.theme, dir: mode.dir })
  try {
    await page.goto(`${url}?${params}`, { waitUntil: 'networkidle', timeout: 45_000 })
    await page.clock.runFor(10_000)
    await page.evaluate(async () => {
      await document.fonts.ready
      await new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done)))
    })
    const image = await page.screenshot({ fullPage: true, animations: 'disabled' })
    const aria = await page.locator('body').ariaSnapshot()
    return { image, aria }
  } catch (error) {
    return { error: String(error).split('\n')[0] }
  } finally {
    await context.close()
  }
}

const baseSha = git('rev-parse', values.base)
const components = values.components
  ? values.components.split(',').filter(Boolean)
  : touchedComponents(baseSha)

if (components.length === 0) {
  console.log(`No component or example changed between ${values.base} and HEAD.`)
  process.exit(0)
}

const baseDist = distFor('base', baseSha)
const headDist = distFor('head', baseSha)
const modes = MODES.filter((mode) => values.modes.split(',').includes(mode.name))

const jobs = components.flatMap((component) => {
  const before = new Set(examplesOf(component, baseSha))
  return examplesOf(component).flatMap((example) =>
    modes.map((mode) => ({ component, example, mode, added: !before.has(example) }))
  )
})

const baseServer = await serve(0, { root: baseDist })
const headServer = await serve(0, { root: headDist })
const origin = (server) => `http://127.0.0.1:${server.address().port}`

rmSync(values.out, { recursive: true, force: true })
mkdirSync(values.out, { recursive: true })

const browser = await chromium.launch()
const results = []
let next = 0

async function worker() {
  while (next < jobs.length) {
    const job = jobs[next++]
    const route = `/frame/example/${job.component}/${job.example}`
    if (job.added) {
      results.push({ ...job, route, status: 'added' })
      continue
    }
    const [before, after] = await Promise.all([
      capture(browser, `${origin(baseServer)}${route}`, job.mode),
      capture(browser, `${origin(headServer)}${route}`, job.mode)
    ])
    const error = before.error ?? after.error
    const pixels = !error && !before.image.equals(after.image)
    const aria = !error && before.aria !== after.aria
    const status = error ? 'error' : pixels || aria ? 'changed' : 'same'
    if (status === 'changed') {
      const stem = join(values.out, `${job.component}--${job.example}--${job.mode.name}`)
      writeFileSync(`${stem}.base.png`, before.image)
      writeFileSync(`${stem}.head.png`, after.image)
      if (aria) {
        writeFileSync(`${stem}.base.aria.yml`, before.aria)
        writeFileSync(`${stem}.head.aria.yml`, after.aria)
      }
    }
    results.push({ ...job, route, status, pixels, aria, error })
  }
}

await Promise.all(Array.from({ length: Number(values.workers) }, worker))
await browser.close()
baseServer.close()
headServer.close()

const sorted = results.sort(
  (a, b) => a.route.localeCompare(b.route) || a.mode.name.localeCompare(b.mode.name)
)
for (const result of sorted.filter((item) => item.status !== 'same')) {
  const what =
    result.status === 'changed'
      ? [result.pixels && 'pixels', result.aria && 'accessibility tree']
          .filter(Boolean)
          .join(' and ')
      : (result.error ?? 'new example, nothing to compare')
  console.log(`${result.status.padEnd(7)} ${result.route} ${result.mode.name}: ${what}`)
}
const count = (status) => sorted.filter((item) => item.status === status).length
console.log(
  `${components.length} components, ${sorted.length} captures against ${values.base} (${baseSha.slice(0, 9)}): ${count('same')} same, ${count('changed')} changed, ${count('added')} new, ${count('error')} errors. Differences are in ${values.out}.`
)
process.exitCode = count('changed') > 0 || count('error') > 0 ? 1 : 0
