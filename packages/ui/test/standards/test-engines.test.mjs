import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import test from 'node:test'
import { fileURLToPath } from 'node:url'

import {
  ENGINES,
  browserInstalled,
  formatSummary,
  parseEngineArgs,
  planRuns
} from '../../../../scripts/test-engines.mjs'

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '../../../..')
const workflow = readFileSync(resolve(ROOT, '.github/workflows/cross-browser.yml'), 'utf8')
const engines = readFileSync(resolve(ROOT, 'apps/visual/playwright.engines.config.ts'), 'utf8')

const matrixList = (key) => {
  const inline = workflow.match(new RegExp(`\\n\\s+${key}: \\[([^\\]]+)\\]`))
  if (inline) return inline[1].split(',').map((item) => item.trim())
  const block = workflow.match(new RegExp(`\\n(\\s+)${key}:\\n((?:\\1  - .+\\n)+)`))
  return block ? [...block[2].matchAll(/- (\S+)/g)].map((m) => m[1]) : []
}

test('pnpm test:engines runs the projects and component browsers cross-browser.yml runs', () => {
  const projects = Object.values(ENGINES).flatMap((engine) => engine.projects)
  assert.deepEqual([...projects].sort(), [...matrixList('project')].sort())
  for (const project of projects) assert.match(engines, new RegExp(`name: '${project}'`))
  const components = Object.values(ENGINES)
    .filter((engine) => engine.components)
    .map((engine) => engine.browser)
  assert.deepEqual(components.sort(), [...matrixList('browser')].sort())
})

test('the default plan mirrors the workflow, one engine at a time', () => {
  const runs = planRuns(parseEngineArgs([]))
  assert.deepEqual(
    runs.filter((r) => r.suite === 'components').map((r) => r.engine),
    ['firefox', 'webkit']
  )
  assert.equal(runs.filter((r) => r.suite === 'pages').length, Object.keys(ENGINES).length)
  const order = runs.map((r) => r.engine).filter((engine, i, all) => engine !== all[i - 1])
  assert.equal(new Set(order).size, order.length, 'each engine runs its suites back to back')
  const components = runs.find((r) => r.engine === 'webkit' && r.suite === 'components')
  assert.equal(components.steps[0].env.BROWSER, 'webkit')
  assert.equal(components.steps[0].env.VITEST_SKIP_LOAD_SENSITIVE, '1')
  assert.ok(components.steps[0].command[1].includes('vitest.matrix.config.ts'))
  assert.ok(components.steps[1].command[1].includes('scripts/test-load-sensitive.mjs'))
})

test('--engine and --suite filter the plan, and Chromium components run only when asked', () => {
  const pages = planRuns(
    parseEngineArgs(['--engine', 'webkit', '--suite', 'pages', '--scope', 'first'])
  )
  assert.equal(pages.length, 1)
  assert.deepEqual(
    pages[0].steps[0].command[1].filter((arg) => arg.startsWith('--project=')),
    ['--project=desktop-webkit', '--project=phone-webkit', '--project=tablet-webkit']
  )
  assert.equal(pages[0].steps[0].env.ENGINES_SCOPE, 'first')
  const chromium = planRuns(parseEngineArgs(['--engine=chromium', '--suite=components']))
  assert.equal(chromium.length, 1)
  assert.equal(chromium[0].steps[0].env.BROWSER, 'chromium')
  assert.throws(() => parseEngineArgs(['--engine', 'opera']), /--engine takes/)
  assert.throws(() => parseEngineArgs(['--suite', 'visual']), /--suite takes/)
  assert.throws(() => parseEngineArgs(['--scope', 'some']), /--scope takes/)
  assert.throws(() => parseEngineArgs(['--fast']), /unknown argument/)
})

test('a browser counts as installed only when its executable exists', () => {
  const pw = { firefox: { executablePath: () => '/pw/firefox' } }
  assert.equal(browserInstalled('firefox', { pw, exists: (p) => p === '/pw/firefox' }), true)
  assert.equal(browserInstalled('firefox', { pw, exists: () => false }), false)
  assert.equal(browserInstalled('webkit', { pw, exists: () => true }), false)
  assert.equal(
    browserInstalled('msedge', {
      platform: 'linux',
      exists: (p) => p === '/opt/microsoft/msedge/msedge'
    }),
    true
  )
})

test('the summary names every run and counts the passes', () => {
  const text = formatSummary([
    { label: 'components on webkit', status: 'pass', seconds: 61, note: '' },
    { label: 'pages on edge', status: 'not run', seconds: 0, note: 'msedge is not installed' }
  ])
  assert.match(text, /✓ components on webkit\s+pass\s+61 s/)
  assert.match(text, /– pages on edge\s+not run.*msedge is not installed/)
  assert.match(text, /1 of 2 runs passed\./)
})
