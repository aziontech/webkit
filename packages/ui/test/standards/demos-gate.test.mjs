import assert from 'node:assert/strict'
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import test from 'node:test'

import { createMemoryHistory, createRouter } from 'vue-router'

import { guideProblems, readGuideProblems } from '../../scripts/lib/demo-guides.mjs'
import {
  boundaryFindings,
  copyFindings,
  EXCEPTIONS_FILE,
  exceptionFindings,
  readGateConfig
} from '../../scripts/lib/demos-gate.mjs'
import {
  linkTargets,
  normalizeTarget,
  resolveTarget,
  routePrefixes
} from '../../scripts/lib/demos-links.mjs'

const page = { render: () => null }

function router() {
  return createRouter({
    history: createMemoryHistory(),
    routes: [
      { path: '/app/items', name: 'items', component: page },
      { path: '/app/items/:id', name: 'item', component: page },
      { path: '/old', redirect: '/app/items' },
      { path: '/:path(.*)*', name: 'not-found', component: page }
    ]
  })
}

function project(files) {
  const dir = mkdtempSync(join(tmpdir(), 'demos-gate-'))
  for (const [rel, content] of Object.entries(files)) {
    mkdirSync(dirname(join(dir, rel)), { recursive: true })
    writeFileSync(join(dir, rel), content)
  }
  return dir
}

test('linkTargets finds RouterLink, href, router.push and path constants', () => {
  const text = [
    '<RouterLink to="/app/items">Items</RouterLink>',
    '<a :href="`/app/items/${item.id}`">Open</a>',
    "router.push('/old')",
    "router.replace({ path: '/app/missing' })",
    "const HOME_PATH = '/home'",
    '<a href="https://example.com/docs">Docs</a>',
    "  organizationHref: '/organizations/acme',",
    "  home: '/en/',",
    '<Frame home-href="/start" />'
  ].join('\n')
  const targets = linkTargets(text).map((hit) => hit.target)
  assert.deepEqual(
    targets.sort(),
    [
      '/app/items',
      '/app/items/__dynamic__',
      '/app/missing',
      '/en/',
      '/home',
      '/old',
      '/organizations/acme',
      '/start'
    ].sort()
  )
})

test('linkTargets with route prefixes finds every literal under a real route', () => {
  const text = [
    "const STEPS = ['/app/items', '/app/itemz']",
    "router.push(id ? `/app/items/${id}` : '/app/items')",
    "const PATHS = [\n  '/nope'\n]",
    "const note = '/usr/local is not a route'"
  ].join('\n')
  const targets = linkTargets(text, { prefixes: routePrefixes(router()) }).map((hit) => hit.target)
  assert.ok(targets.includes('/app/itemz'))
  assert.ok(targets.includes('/app/items/__dynamic__'))
  assert.ok(targets.includes('/nope'))
  assert.ok(!targets.some((target) => target.startsWith('/usr')))
})

test('normalizeTarget skips route patterns and fully dynamic links', () => {
  assert.equal(normalizeTarget('/app/items/:id'), null)
  assert.equal(normalizeTarget('/${base}/items'), null)
  assert.equal(normalizeTarget('/docs#install'), '/docs')
})

test('resolveTarget follows redirects and checks params against the seeds', async () => {
  const r = router()
  const seeds = new Map([['item', (id) => id === '42']])
  assert.equal((await resolveTarget(r, seeds, '/old')).ok, true)
  assert.equal((await resolveTarget(r, seeds, '/app/items/42')).ok, true)
  assert.equal((await resolveTarget(r, seeds, '/app/items/__dynamic__')).ok, true)
  const missing = await resolveTarget(r, seeds, '/app/items/7')
  assert.equal(missing.ok, false)
  assert.match(missing.reason, /no seeded record/)
  const nowhere = await resolveTarget(r, seeds, '/app/nowhere')
  assert.equal(nowhere.ok, false)
  assert.match(nowhere.reason, /not-found/)
  assert.equal((await resolveTarget(r, seeds, '/app/__dynamic__')).ok, true)
  const unseeded = await resolveTarget(r, new Map(), '/app/items/42')
  assert.match(unseeded.reason, /no seed lookup/)
})

test('boundaryFindings fails a local .vue and an import of an unlisted file', () => {
  const dir = project({
    'src/pages/list-page.vue':
      "<script setup>\nimport Local from '../components/local.vue'\nimport { rows } from '../lib/data'\n</script>\n",
    'src/components/local.vue': '<template><p /></template>\n',
    'src/lib/data.ts': 'export const rows = []\n',
    'demos-allowed.json': JSON.stringify({ glue: { 'src/lib/data.ts': 'rows' } })
  })
  try {
    const findings = boundaryFindings(dir, readGateConfig(dir), new Set(), {
      uiExports: {},
      dependencies: new Set()
    })
    assert.ok(findings.some((f) => f.rule === 'boundary' && f.file === 'src/components/local.vue'))
    assert.ok(findings.some((f) => f.rule === 'import' && f.target === 'src/components/local.vue'))
    assert.ok(!findings.some((f) => f.file === 'src/lib/data.ts' || f.target === 'src/lib/data.ts'))
  } finally {
    rmSync(dir, { recursive: true, force: true })
  }
})

test('boundaryFindings fails glue that renders UI', () => {
  const dir = project({
    'src/lib/view.ts': "import { h } from 'vue'\nexport const view = () => h('div')\n",
    'demos-allowed.json': JSON.stringify({ glue: { 'src/lib/view.ts': 'helper' } })
  })
  try {
    const findings = boundaryFindings(dir, readGateConfig(dir), new Set(), {
      uiExports: {},
      dependencies: new Set(['vue'])
    })
    assert.ok(findings.some((f) => f.rule === 'glue' && f.file === 'src/lib/view.ts'))
  } finally {
    rmSync(dir, { recursive: true, force: true })
  }
})

test('exceptionFindings fails while an exception list exists, empty or not', () => {
  const dir = project({ 'src/main.ts': 'export {}\n' })
  try {
    assert.deepEqual(exceptionFindings(dir), [])
    writeFileSync(join(dir, EXCEPTIONS_FILE), '{"files":{},"staleCopies":{},"links":[]}\n')
    assert.deepEqual(
      exceptionFindings(dir).map((f) => f.key),
      ['exceptions:file']
    )
  } finally {
    rmSync(dir, { recursive: true, force: true })
  }
})

test('copyFindings fails a manifest source outside its own block', () => {
  const dir = project({
    'src/blocks/hack.vue': '<template><p /></template>\n',
    'azion-ui.blocks.json': JSON.stringify({
      blocks: {
        'view/view-table': {
          version: '0.0.0',
          files: [{ path: 'src/blocks/hack.vue', source: '../../apps/demos/src/blocks/hack.vue' }]
        }
      }
    })
  })
  try {
    const ui = { root: join(dir, 'ui'), version: '0.0.0', installed: true }
    mkdirSync(join(ui.root, 'blocks/view/view-table'), { recursive: true })
    writeFileSync(join(ui.root, 'blocks/view/view-table/block.json'), '{}')
    const { findings } = copyFindings(dir, ui)
    assert.ok(findings.some((f) => f.key === 'copy-source:src/blocks/hack.vue'))
  } finally {
    rmSync(dir, { recursive: true, force: true })
  }
})

test('boundaryFindings fails an import outside the demos and an unknown route file', () => {
  const dir = project({
    'app/src/pages/list-page.vue':
      "<script setup>\nimport Raw from '../../../outside/raw.vue'\n</script>\n",
    'app/src/routes/extra.ts': 'export const x = 1\n',
    'outside/raw.vue': '<template><p /></template>\n'
  })
  try {
    const app = join(dir, 'app')
    const findings = boundaryFindings(app, readGateConfig(app), new Set(), {
      uiExports: {},
      dependencies: new Set()
    })
    assert.ok(findings.some((f) => f.rule === 'import' && /outside apps\/demos/.test(f.message)))
    assert.ok(findings.some((f) => f.rule === 'boundary' && f.file === 'src/routes/extra.ts'))
  } finally {
    rmSync(dir, { recursive: true, force: true })
  }
})

const GUIDE = `---
flow: items
---

The list of items.

## When to use

- An app lists items.

## When not to use

- It lists nothing.

## Steps

### /app/items

Filter the list.

### /app/items/:id

Read one item.

## States

- \`/app/items?state=empty\`: Empty. The list has no items.

## Adapt it

- Replace the store.
`
const GUIDE_FLOWS = [{ name: 'items', routes: ['/app/items', '/app/items/:id'] }]

test('guideProblems passes a content file that matches its flow', () => {
  assert.deepEqual(guideProblems('items', GUIDE, GUIDE_FLOWS), [])
})

test('guideProblems fails a content file that drifts from its flow', () => {
  const problems = (source, name = 'items') => guideProblems(name, source, GUIDE_FLOWS).join('\n')
  assert.match(problems(GUIDE, 'other'), /names no flow/)
  assert.match(problems(GUIDE.replace('flow: items', 'flow: other')), /the file is named items/)
  assert.match(problems(GUIDE.replace('The list of items.', '')), /no purpose/)
  assert.match(problems(GUIDE.replace('## Adapt it', '## Notes')), /no "## Adapt it" section/)
  assert.match(
    problems(GUIDE.replace('### /app/items/:id', '### /app/gone')),
    /has no step for \/app\/items\/:id[\s\S]*\/app\/gone, which is not a route/
  )
  assert.match(problems(GUIDE.replace('Read one item.', '')), /says nothing under the step/)
  assert.match(
    problems(GUIDE.replace('/app/items?state=empty', '/app/gone?state=empty')),
    /opens the state Empty at \/app\/gone/
  )
  assert.match(problems(GUIDE.replace('`/app/items?state=empty`: ', '')), /no address/)
  assert.match(problems(GUIDE + 'x'.repeat(3000)), /characters long/)
})

test('readGuideProblems fails a flow that has no content file', () => {
  const dir = project({ 'flows/items.md': GUIDE })
  const flows = [...GUIDE_FLOWS, { name: 'other', routes: ['/other'] }]
  assert.deepEqual(readGuideProblems(dir, GUIDE_FLOWS), [])
  assert.deepEqual(
    readGuideProblems(dir, flows).map((entry) => entry.file),
    ['flows/other.md']
  )
  rmSync(dir, { recursive: true, force: true })
})
