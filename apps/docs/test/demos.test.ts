import assert from 'node:assert/strict'
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import test from 'node:test'

import { buildIndex, navIndex } from '../plugins/content.ts'
import { demoFlowItems, demoFlowPages } from '../plugins/demo-flows.ts'
import { copyDemos } from '../plugins/demos.ts'
import { siteMarkdown } from '../plugins/llms-pages.ts'
import { pageRoutes } from '../plugins/routes.ts'
import { AREA_ROUTES, demoPagePath, DEMOS_PATH, PLANNED_PAGES } from '../src/lib/areas.ts'
import { messages } from '../src/lib/i18n.ts'
import { createNav } from '../src/lib/nav-build.ts'
import { fullSidebarTree } from '../src/lib/sidebar-tree.ts'
import { stagePlaces } from '../src/lib/stage.ts'

const read = (path: string) => readFileSync(new URL(`../${path}`, import.meta.url), 'utf8')

test('copyDemos puts the demos build under dist/demos and replaces an older copy', (t) => {
  const dir = mkdtempSync(join(tmpdir(), 'docs-demos-'))
  t.after(() => rmSync(dir, { recursive: true, force: true }))
  const dist = join(dir, 'dist')
  const build = join(dir, 'dist-docs')
  mkdirSync(join(build, 'assets'), { recursive: true })
  mkdirSync(join(dist, 'demos'), { recursive: true })
  writeFileSync(join(dist, 'demos', 'stale.js'), '')
  writeFileSync(join(build, 'index.html'), '<script src="/demos/assets/main.js"></script>')
  writeFileSync(join(build, 'assets', 'main.js'), '')
  assert.equal(copyDemos(dist, build), true)
  assert.match(readFileSync(join(dist, 'demos', 'index.html'), 'utf8'), /\/demos\/assets\//)
  assert.ok(existsSync(join(dist, 'demos', 'assets', 'main.js')))
  assert.ok(!existsSync(join(dist, 'demos', 'stale.js')))
})

test('copyDemos leaves dist alone when the demos were not built', (t) => {
  const dir = mkdtempSync(join(tmpdir(), 'docs-demos-'))
  t.after(() => rmSync(dir, { recursive: true, force: true }))
  assert.equal(copyDemos(join(dir, 'dist'), join(dir, 'missing')), false)
  assert.ok(!existsSync(join(dir, 'dist')))
})

test('a block page links to the first demo route that uses the block', () => {
  const { blocks } = buildIndex()
  assert.equal(
    blocks.find((block) => block.id === 'view/view-table')?.demo,
    '/demos/console/resources'
  )
  assert.equal(
    blocks.find((block) => block.id === 'edit/edit-delete-dialog')?.demo,
    '/demos/console/resources/1020655/delete'
  )
})

test('Product UI, Demos is a real page in its menu place, no longer a planned one', () => {
  assert.ok(!PLANNED_PAGES.some((page) => page.path === DEMOS_PATH))
  assert.ok(AREA_ROUTES.includes(DEMOS_PATH))
  const router = read('src/router.ts')
  assert.match(
    router,
    /path: DEMOS_PATH,\s+name: 'demos',\s+component: \(\) => import\('\.\/pages\/demos-page\.vue'\)/
  )
  assert.match(router, /path: `\$\{DEMOS_PATH\}\/:flow`,\s+name: 'demo'/)
  assert.ok(!existsSync(new URL('../src/pages/planned/product-ui-demos.vue', import.meta.url)))
})

test('a flow with a content file has a built page, a Markdown twin and a row in the sidebar', () => {
  const index = navIndex(buildIndex())
  const built = new Set(pageRoutes())
  const nav = createNav(index)
  assert.deepEqual(index.demos, demoFlowItems())
  assert.equal(index.demos.length, demoFlowPages().length)
  for (const flow of demoFlowPages()) {
    const path = demoPagePath(flow.name)
    assert.ok(built.has(path), path)
    assert.match(siteMarkdown(`${path}.md`) ?? '', new RegExp(`^# ${flow.title}$`, 'm'))
    const tree = fullSidebarTree(nav, messages, 'product-ui', path)
    assert.equal(tree.activeKey, path)
    assert.ok(tree.path.includes(`level:${DEMOS_PATH}`), path)
  }
})

test('the sidebar lists every demo flow, a flow without a page at its card', () => {
  const index = navIndex(buildIndex())
  const demos = [
    { name: 'one', title: 'One', surface: 'app', guide: true },
    { name: 'two', title: 'Two', surface: 'docs', guide: false }
  ]
  const groups = createNav({ ...index, demos }).demoGroups(messages)
  assert.deepEqual(groups, [
    { label: 'Console', items: [{ label: 'One', to: '/product-ui/demos/one' }] },
    { label: 'Docs', items: [{ label: 'Two', to: '/product-ui/demos#flow-two' }] }
  ])
})

test('the demo page takes every word from the catalog', () => {
  for (const file of ['src/pages/demos-page.vue', 'src/pages/demo-page.vue']) {
    const template = read(file).split('<template>')[1] ?? ''
    assert.doesNotMatch(template, />\s*[A-Za-z][^<{]*</, file)
    assert.doesNotMatch(template, /\s(title|description)="[A-Za-z]/, file)
  }
})

test('the block list numbers a step as the picker does, over the steps the stage shows', () => {
  const link = (id: string) => ({ href: `/blocks/${id}`, title: id })
  const shown = [
    { blocks: [link('view/view-table')] },
    { blocks: [link('create/create-page'), link('view/view-table')] },
    {}
  ]
  assert.deepEqual(stagePlaces(shown, '/blocks/view/view-table'), [1, 2])
  assert.deepEqual(stagePlaces(shown, '/blocks/create/create-page'), [2])
  assert.deepEqual(stagePlaces(shown, '/blocks/state/state-loading'), [])
  assert.match(read('src/pages/demo-page.vue'), /stagePlaces\(stages\.value,/)
})
