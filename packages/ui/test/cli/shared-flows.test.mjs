import assert from 'node:assert/strict'
import {
  existsSync,
  mkdirSync,
  mkdtempSync,
  readdirSync,
  readFileSync,
  rmSync,
  symlinkSync,
  writeFileSync
} from 'node:fs'
import { createRequire } from 'node:module'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import test from 'node:test'
import { pathToFileURL } from 'node:url'

import { checksum } from '../../src/cli/blocks.js'
import { createStarter } from '../../src/cli/create.js'
import { flowRecords } from '../../src/cli/demos.js'
import {
  FLOW_ROUTES_INDEX,
  flowRoutesPath,
  flowRoutesSource,
  routeShells
} from '../../src/cli/flow-routes.js'
import { applyAddFlow, planAddFlow, readFlows } from '../../src/cli/flows.js'
import { cleanup, cli, cliJson, makeProject, PKG_ROOT } from './lib/cli-project.mjs'
import { ts, typeErrors } from './lib/type-check.mjs'

const DEMOS = resolve(PKG_ROOT, '../../apps/demos')
const { flows } = readFlows(PKG_ROOT)
const require = createRequire(join(PKG_ROOT, 'package.json'))
const ROUTER = 'src/router/index.ts'
const SHELL_PAGE = /console-shell-page\.vue/g

const text = (dir, path) => readFileSync(join(dir, path), 'utf8')

const tree = (dir, at = '') =>
  Object.fromEntries(
    readdirSync(join(dir, at), { recursive: true, withFileTypes: true })
      .filter((entry) => entry.isFile() && !entry.parentPath.includes('node_modules'))
      .map((entry) => join(entry.parentPath, entry.name))
      .sort()
      .map((path) => [path.slice(dir.length + 1), readFileSync(path, 'utf8')])
  )

function linkPackages(dir) {
  mkdirSync(join(dir, 'node_modules/@aziontech'), { recursive: true })
  symlinkSync(PKG_ROOT, join(dir, 'node_modules/@aziontech/ui'), 'dir')
  symlinkSync(join(PKG_ROOT, '../theme'), join(dir, 'node_modules/@aziontech/theme'), 'dir')
}

function createdApp(t, name, template) {
  const parent = mkdtempSync(join(tmpdir(), 'azion-ui-shared-flows-'))
  t.after(() => rmSync(parent, { recursive: true, force: true }))
  const dir = join(parent, name)
  createStarter(dir, template, { source: DEMOS, init: false })
  linkPackages(dir)
  return dir
}

async function appRoutes(dir) {
  const out = mkdtempSync(join(tmpdir(), 'azion-ui-routes-'))
  try {
    const folder = join(dir, 'src/router/flows')
    for (const name of readdirSync(folder)) {
      const js = ts
        .transpileModule(readFileSync(join(folder, name), 'utf8'), {
          compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 }
        })
        .outputText.replace(/ from '(\.\/[^']+)'/g, " from '$1.mjs'")
      writeFileSync(join(out, name.replace(/\.ts$/, '.mjs')), js)
    }
    return (await import(pathToFileURL(join(out, 'index.mjs')).href)).default
  } finally {
    rmSync(out, { recursive: true, force: true })
  }
}

function addFlows(dir, names) {
  for (const name of names) {
    const run = cliJson(dir, 'add', `flow/${name}`)
    assert.equal(run.code, 0, run.stderr)
  }
}

test('flows share one console shell route, whatever the order they are added in', async () => {
  const orders = [
    ['resources', 'settings', 'network-lists'],
    ['network-lists', 'settings', 'resources']
  ]
  const apps = orders.map(() => makeProject({}, { installAzionUi: true }))
  try {
    orders.forEach((names, i) => addFlows(apps[i], names))
    assert.deepEqual(tree(apps[0]), tree(apps[1]))

    const [dir] = apps
    const folder = join(dir, 'src/router/flows')
    const shells = readdirSync(folder).flatMap((name) => [
      ...readFileSync(join(folder, name), 'utf8').matchAll(SHELL_PAGE)
    ])
    assert.equal(shells.length, 1)

    const { createMemoryHistory, createRouter } = require('vue-router')
    const routes = await appRoutes(dir)
    const router = createRouter({ history: createMemoryHistory(), routes })
    const shell = routes.find((route) => route.path === '/console')
    assert.equal(routes.filter((route) => route.path === '/console').length, 1)
    for (const name of orders[0]) {
      const flow = flows.find((entry) => entry.name === name)
      for (const record of flowRecords(DEMOS, flow).pages) {
        const hit = router.resolve(record.path.replace(/:\w+/g, '7'))
        assert.equal(hit.name, record.name, record.path)
        if (record.parents.length) {
          assert.equal(String(hit.matched[0].components.default), String(shell.component))
        }
      }
    }
    assert.equal(router.resolve('/console/nope/deep').matched.length, 2)
    assert.deepEqual(typeErrors(dir, [FLOW_ROUTES_INDEX]), [])
  } finally {
    apps.forEach(cleanup)
  }
})

test('every flow together resolves every route it lists', async () => {
  const dir = makeProject({}, { installAzionUi: true })
  try {
    for (const flow of flows) {
      const plan = planAddFlow(dir, `flow/${flow.name}`)
      assert.ok(plan.ok, plan.message)
      applyAddFlow(dir, plan)
    }
    const { createMemoryHistory, createRouter } = require('vue-router')
    const routes = await appRoutes(dir)
    const router = createRouter({ history: createMemoryHistory(), routes })
    const paths = new Set(router.getRoutes().map((route) => route.path))
    for (const flow of flows) for (const path of flow.routes) assert.ok(paths.has(path), path)
    const shells = routes.filter((route) => route.children).map((route) => route.path)
    assert.deepEqual(
      shells,
      routeShells(DEMOS).map((shell) => shell.path)
    )
    assert.deepEqual(typeErrors(dir, [FLOW_ROUTES_INDEX]), [])
  } finally {
    cleanup(dir)
  }
})

test('adding the same flow again changes nothing', () => {
  const dir = makeProject({}, { installAzionUi: true })
  try {
    addFlows(dir, ['resources', 'settings'])
    const before = tree(dir)
    const again = cliJson(dir, 'add', 'flow/resources')
    assert.deepEqual(again.json.written, [])
    assert.deepEqual(tree(dir), before)
  } finally {
    cleanup(dir)
  }
})

test('a second flow needs no new registration once the app imports the index', () => {
  const router = "import flowRoutes from './flows'\n\nexport default flowRoutes\n"
  const dir = makeProject({ [ROUTER]: router }, { installAzionUi: true })
  try {
    addFlows(dir, ['settings'])
    const run = cli(dir, 'add', 'flow/network-lists')
    assert.match(run.stdout, /updated src\/router\/flows\/index\.ts/)
    assert.match(run.stdout, /nothing to register/)
    assert.equal(text(dir, ROUTER), router)
  } finally {
    cleanup(dir)
  }
})

test('an index the person edited is kept, and add says what to put in it', () => {
  const dir = makeProject({}, { installAzionUi: true })
  try {
    addFlows(dir, ['settings'])
    const edited = `${text(dir, FLOW_ROUTES_INDEX)}export const EDITED = true\n`
    writeFileSync(join(dir, FLOW_ROUTES_INDEX), edited)
    const run = cli(dir, 'add', 'flow/network-lists')
    assert.equal(text(dir, FLOW_ROUTES_INDEX), edited)
    assert.match(run.stdout, /import \* as networkLists from '\.\/network-lists'/)
    assert.match(run.stdout, /\.\.\.networkLists\.routes in routes/)
    assert.match(run.stdout, /\.\.\.networkLists\.consoleRoutes in the children of \/console/)
    assert.equal(cli(dir, 'add', 'flow/network-lists', '--force').code, 0)
    assert.ok(!text(dir, FLOW_ROUTES_INDEX).includes('EDITED'))
  } finally {
    cleanup(dir)
  }
})

test('a flow whose routes file was deleted leaves the index at the next add', () => {
  const dir = makeProject({}, { installAzionUi: true })
  try {
    addFlows(dir, ['settings', 'resources'])
    rmSync(join(dir, flowRoutesPath('settings')))
    addFlows(dir, ['resources'])
    assert.doesNotMatch(text(dir, FLOW_ROUTES_INDEX), /settings/)
  } finally {
    cleanup(dir)
  }
})

function earlierFlow(name, router) {
  const flow = flows.find((entry) => entry.name === name)
  const { pages, fallbacks } = flowRecords(DEMOS, flow)
  const content = flowRoutesSource(
    DEMOS,
    [...pages, ...fallbacks].map((record) => record.path)
  )
  const manifest = {
    package: '@aziontech/ui',
    blocks: {},
    flows: { [name]: { routes: flow.routes, checksum: checksum(content) } }
  }
  const files = {
    [flowRoutesPath(name)]: content,
    'azion-ui.blocks.json': JSON.stringify(manifest),
    [ROUTER]: router
  }
  return { content, dir: makeProject(files, { installAzionUi: true }) }
}

test('a flow an earlier version added keeps the file its router imports, until it stops', () => {
  const { content, dir } = earlierFlow(
    'settings',
    "import settingsRoutes from './flows/settings'\n\nexport default settingsRoutes\n"
  )
  try {
    addFlows(dir, ['settings'])
    assert.equal(text(dir, flowRoutesPath('settings')), content)
    assert.ok(!existsSync(join(dir, FLOW_ROUTES_INDEX)))

    const second = cliJson(dir, 'add', 'flow/resources')
    assert.deepEqual(second.json.separateFlows, ['settings'])
    assert.equal(text(dir, flowRoutesPath('settings')), content)
    assert.doesNotMatch(text(dir, FLOW_ROUTES_INDEX), /settings/)
    assert.match(cli(dir, 'add', 'flow/resources').stdout, /earlier version.*: settings\./)

    writeFileSync(
      join(dir, ROUTER),
      "import flowRoutes from './flows'\n\nexport default flowRoutes\n"
    )
    const moved = cliJson(dir, 'add', 'flow/settings')
    assert.deepEqual(moved.json.separateFlows, [])
    assert.match(text(dir, FLOW_ROUTES_INDEX), /\.\.\.settings\.consoleRoutes/)
    assert.doesNotMatch(text(dir, flowRoutesPath('settings')), SHELL_PAGE)
  } finally {
    cleanup(dir)
  }
})

test('an app made with create --template app gets no second shell route', (t) => {
  const dir = createdApp(t, 'acme-console', 'app')
  const before = tree(dir)
  for (const name of ['resources', 'settings']) {
    const run = cliJson(dir, 'add', `flow/${name}`)
    assert.equal(run.json.registered, true)
    assert.equal(run.json.routesFile, null)
    assert.deepEqual(run.json.written, [])
  }
  assert.ok(!existsSync(join(dir, 'src/router/flows')))
  const after = tree(dir)
  delete before['azion-ui.blocks.json']
  delete after['azion-ui.blocks.json']
  assert.deepEqual(after, before)
})

test('an app made with create that dropped a flow takes it back under its own shell route', (t) => {
  const dir = createdApp(t, 'acme-console', 'app')
  const own = 'src/routes/app.ts'
  const pruned = text(dir, own).replace(
    /\n      \{\n        path: 'network-lists',\n[\s\S]*?\n      \},(?=\n)/,
    ''
  )
  assert.notEqual(pruned, text(dir, own))
  writeFileSync(join(dir, own), pruned)
  const run = cli(dir, 'add', 'flow/network-lists')
  assert.equal(run.code, 0, run.stderr)
  assert.match(run.stdout, /src\/routes\/app\.ts has the \/console shell route already/)
  assert.match(run.stdout, /\.\.\.networkLists\.consoleRoutes to its children/)
  assert.match(text(dir, flowRoutesPath('network-lists')), /name: 'network-lists'/)
  assert.doesNotMatch(text(dir, flowRoutesPath('network-lists')), /network-list-create/)
  assert.ok(!existsSync(join(dir, FLOW_ROUTES_INDEX)))
})

test('an app made with create --template site takes console flows under one shell', (t) => {
  const dir = createdApp(t, 'acme-site', 'site')
  const run = cli(dir, 'add', 'flow/resources')
  assert.match(run.stdout, /in src\/router\.ts: import flowRoutes from '\.\/router\/flows'/)
  addFlows(dir, ['settings'])
  assert.equal([...text(dir, FLOW_ROUTES_INDEX).matchAll(SHELL_PAGE)].length, 1)
})
