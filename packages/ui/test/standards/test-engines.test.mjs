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
import { importGraph } from '../../../../apps/visual/scripts/changed-scope.mjs'
import { changedPlan, fullPlan } from '../../../../apps/visual/scripts/engine-plan.mjs'

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '../../../..')
const workflow = readFileSync(resolve(ROOT, '.github/workflows/cross-browser.yml'), 'utf8')
const nightly = readFileSync(resolve(ROOT, '.github/workflows/nightly.yml'), 'utf8')
const engines = readFileSync(resolve(ROOT, 'apps/visual/playwright.engines.config.ts'), 'utf8')

test('the night runs every project and component browser pnpm test:engines knows', () => {
  const plan = fullPlan()
  const projects = Object.values(ENGINES).flatMap((engine) => engine.projects)
  assert.deepEqual([...plan.projects].sort(), [...projects].sort())
  for (const project of projects) assert.match(engines, new RegExp(`name: '${project}'`))
  const components = Object.values(ENGINES)
    .filter((engine) => engine.components)
    .map((engine) => engine.browser)
  assert.deepEqual([...plan.browsers].sort(), components.sort())
  for (const output of ['browsers', 'component-shards', 'projects', 'page-shards'])
    assert.match(workflow, new RegExp(`fromJSON\\(needs\\.plan\\.outputs\\.${output}\\)`))
  assert.match(nightly, /uses: \.\/\.github\/workflows\/cross-browser\.yml/)
})

test('a pull request runs Firefox and WebKit on the changed component, and nothing for docs', () => {
  const graph = importGraph()
  const table = changedPlan(['packages/ui/src/components/data/table/table.vue'], graph)
  assert.ok(table.tests.includes('src/components/data/table/table.test.ts'))
  assert.ok(!table.tests.some((file) => file.includes('/button/')))
  assert.deepEqual(table.componentShards, [1])
  assert.deepEqual(table.projects, ['desktop-firefox', 'desktop-webkit', 'phone-webkit'])
  assert.ok(table.scope.examples.includes('table'))

  const shared = changedPlan(['packages/ui/src/composables/use-direction/use-direction.ts'], graph)
  assert.ok(shared.tests.includes('src/composables/use-direction/use-direction.test.ts'))
  assert.ok(shared.tests.some((file) => file.startsWith('src/components/')))

  const docs = changedPlan(['ROADMAP.md', '.specs/button.md'], graph)
  assert.deepEqual([docs.componentShards, docs.pageShards], [[], []])

  const site = changedPlan(['apps/docs/src/main.ts'], graph)
  assert.deepEqual(site.componentShards, [])
  assert.deepEqual(site.pageShards, [1, 2])

  const theme = changedPlan(['packages/theme/src/index.js'], graph)
  assert.equal(theme.componentShards.length, 8)
  assert.deepEqual(theme.tests, [])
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
