import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import test from 'node:test'

import { buildDemosIndex } from '../../scripts/lib/demos-index.mjs'
import { loadCatalog, searchDemos } from '../../src/catalog/index.js'
import { readAreaRoutes } from '../../src/cli/demos.js'
import { cleanup, makeProject, PKG_ROOT } from './lib/cli-project.mjs'

const ROUTES = `import type { RouteRecordRaw } from 'vue-router'

const TITLE = 'Widgets'
const shell = () => import('../components/shell.vue')
const list = () => import('../pages/list-page.vue')

const routes: RouteRecordRaw[] = [
  { path: '/old', redirect: '/app/widgets' },
  {
    path: '/app/widgets/new',
    name: 'widget-create',
    component: () => import('../pages/create-page.vue'),
    meta: { shell: 'focused', title: \`Create - \${TITLE}\` }
  },
  {
    path: '/app',
    component: shell,
    redirect: '/app/widgets',
    children: [
      { path: 'widgets', name: 'widgets', component: list, meta: { title: TITLE, home: true } },
      {
        path: 'widgets/:id',
        name: 'widget',
        component: () => import('../pages/detail-page.vue'),
        meta: { title: (route) => String(route.params.id), example: '/app/widgets/7' }
      },
      {
        path: 'widgets/:id/edit',
        name: 'widget-edit',
        component: () => import('../pages/detail-page.vue'),
        meta: {
          title: (route) => String(route.params.id),
          indexTitle: \`Edit widget - \${TITLE}\`,
          example: '/app/widgets/7/edit'
        }
      },
      { path: ':path(.*)*', component: () => import('../pages/not-found-page.vue') }
    ]
  }
]

export default routes
`

function demoApp() {
  const page = (name) =>
    `<script setup lang="ts">\n  import X from '../blocks/${name}.vue'\n</script>\n`
  return makeProject({
    'src/routes/app.ts': ROUTES,
    'src/components/shell.vue': page('shell'),
    'src/pages/list-page.vue': page('list'),
    'src/pages/create-page.vue': page('create'),
    'src/pages/detail-page.vue': page('detail'),
    'src/pages/not-found-page.vue': '<template><p>none</p></template>\n',
    'src/blocks/shell.vue': '<template><slot /></template>\n',
    'src/blocks/list.vue': '<template><ul /></template>\n',
    'src/blocks/create.vue': '<template><form /></template>\n',
    'src/blocks/detail.vue': '<template><dl /></template>\n'
  })
}

test('readAreaRoutes reads paths, names, titles and pages from a route file', (t) => {
  const dir = demoApp()
  t.after(() => cleanup(dir))
  const routes = readAreaRoutes(dir, 'app')
  assert.deepEqual(
    routes.map(({ path, name, title, example, home }) => ({ path, name, title, example, home })),
    [
      {
        path: '/app/widgets/new',
        name: 'widget-create',
        title: 'Create - Widgets',
        example: null,
        home: false
      },
      { path: '/app/widgets', name: 'widgets', title: 'Widgets', example: null, home: true },
      {
        path: '/app/widgets/:id',
        name: 'widget',
        title: null,
        example: '/app/widgets/7',
        home: false
      },
      {
        path: '/app/widgets/:id/edit',
        name: 'widget-edit',
        title: 'Edit widget - Widgets',
        example: '/app/widgets/7/edit',
        home: false
      }
    ]
  )
  assert.deepEqual(routes[1].imports, ['src/components/shell.vue', 'src/pages/list-page.vue'])
})

test('readAreaRoutes returns nothing for an area with no route file', (t) => {
  const dir = demoApp()
  t.after(() => cleanup(dir))
  assert.deepEqual(readAreaRoutes(dir, 'site'), [])
})

test('catalog/demos.json is the index of the demo routes', () => {
  const committed = JSON.parse(readFileSync(join(PKG_ROOT, 'catalog/demos.json'), 'utf8'))
  assert.deepEqual(committed, buildDemosIndex())
  const { routes } = committed
  const home = routes.find((route) => route.home)
  assert.equal(home.path, '/console')
  assert.deepEqual(
    home.blocks.map((block) => block.id),
    ['account/account-hierarchy', 'dashboard/dashboard-home', 'shell/shell-console']
  )
  const list = routes.find((route) => route.path === '/console/resources')
  assert.deepEqual(
    list.blocks.map((block) => block.id),
    ['account/account-hierarchy', 'shell/shell-console', 'view/view-table']
  )
  assert.ok(list.blocks.every((block) => block.docs === `/blocks/${block.id}`))
  assert.ok(['app', 'site', 'docs'].every((area) => committed.starters[area]))
  assert.ok(list.tests.some((entry) => entry.kind === 'agent-task'))
  const titles = new Set()
  for (const route of routes) {
    assert.notEqual(route.title, route.name, `${route.path} has a static title or indexTitle`)
    assert.notEqual(route.title, route.path, `${route.path} has a static title or indexTitle`)
    const key = `${route.area} ${route.title}`
    assert.ok(!titles.has(key), `${route.path} repeats the title ${route.title}`)
    titles.add(key)
    assert.ok(['app', 'site', 'docs'].includes(route.area), route.path)
    assert.ok(route.files.length > 0, `${route.path} names its page file`)
    if (route.url) assert.ok(!route.url.includes(':'), `${route.path} opens at a real address`)
  }
})

test('searchDemos ranks the demo page for a request and lists the starter', () => {
  const catalog = loadCatalog(PKG_ROOT)
  const answer = searchDemos(catalog, 'delete dialog')
  assert.equal(answer.ok, true)
  assert.equal(answer.matches[0].path, '/console/resources/:id/delete')
  assert.equal(answer.matches[0].url, '/console/resources/1020655/delete')
  assert.match(answer.matches[0].starter, /--template app$/)
  assert.ok(
    answer.matches[0].blocks.every(
      (block) => block.guidelines === `blocks/${block.id}/guidelines.md`
    )
  )
  const all = searchDemos(catalog, '', { area: 'app' })
  assert.equal(all.count, all.matches.length)
  assert.ok(all.matches.every((match) => match.area === 'app'))
})
