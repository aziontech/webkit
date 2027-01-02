import assert from 'node:assert/strict'
import {
  existsSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  symlinkSync,
  writeFileSync
} from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import test from 'node:test'

import { appVersion, createStarter, DEMO_ONLY } from '../../src/cli/create.js'
import { flowRecords, resolveFlow } from '../../src/cli/demos.js'
import {
  FLOW_ROUTES_INDEX,
  flowFileSource,
  flowRoutesPath,
  flowRoutesSource
} from '../../src/cli/flow-routes.js'
import { readFlows } from '../../src/cli/flows.js'
import { cleanup, cli, cliJson, makeProject, PKG_ROOT } from './lib/cli-project.mjs'

const DEMOS = resolve(PKG_ROOT, '../../apps/demos')
const { flows } = readFlows(PKG_ROOT)
const demoManifest = JSON.parse(readFileSync(join(DEMOS, 'azion-ui.blocks.json'), 'utf8'))

const demoEntries = (paths) => {
  const wanted = new Set(paths)
  const entries = {}
  for (const [id, entry] of Object.entries(demoManifest.blocks)) {
    const files = entry.files
      .filter((file) => wanted.has(file.path))
      .sort((a, b) => a.path.localeCompare(b.path))
    if (files.length) entries[id] = { version: entry.version, files }
  }
  return entries
}

test('the catalog lists every flow with its pages', () => {
  assert.ok(flows.length > 0)
  const names = flows.map((flow) => flow.name)
  assert.deepEqual([...new Set(names)], names)
  for (const flow of flows) {
    assert.ok(flow.pages.length > 0, `${flow.name} installs no page`)
  }
})

test('no flow ships the demo chrome', () => {
  for (const flow of flows) {
    const resolved = resolveFlow(DEMOS, flow)
    const files = [...resolved.pages, ...resolved.blockFiles, ...resolved.glue]
    assert.deepEqual(resolved.pages, flow.pages)
    for (const chrome of DEMO_ONLY)
      assert.ok(!files.includes(chrome), `${flow.name} ships ${chrome}`)
  }
})

for (const flow of flows) {
  test(`add flow/${flow.name} writes exactly what the demo runs`, () => {
    const dir = makeProject({}, { installAzionUi: true })
    try {
      const run = cliJson(dir, 'add', `flow/${flow.name}`)
      assert.equal(run.code, 0, run.stderr)
      const resolved = resolveFlow(DEMOS, flow)
      const expected = [...resolved.pages, ...resolved.blockFiles, ...resolved.glue].sort()
      const routesPath = flowRoutesPath(flow.name)
      assert.deepEqual(
        [...run.json.written].sort(),
        [...expected, routesPath, FLOW_ROUTES_INDEX].sort()
      )
      const { pages, fallbacks } = flowRecords(DEMOS, flow)
      assert.equal(
        readFileSync(join(dir, routesPath), 'utf8'),
        flowFileSource(
          DEMOS,
          [...pages, ...fallbacks].map((record) => record.path)
        )
      )
      for (const file of expected) {
        assert.ok(existsSync(join(dir, file)), `${file} was not written`)
        assert.equal(
          readFileSync(join(dir, file), 'utf8'),
          appVersion(DEMOS, file, readFileSync(join(DEMOS, file), 'utf8'), 'demo'),
          `${file} differs from apps/demos/${file}`
        )
      }
      const manifest = JSON.parse(readFileSync(join(dir, 'azion-ui.blocks.json'), 'utf8'))
      assert.deepEqual(manifest.blocks, demoEntries(resolved.blockFiles))
      assert.deepEqual(Object.keys(manifest.blocks).sort(), [...flow.installBlocks].sort())
      assert.deepEqual(
        run.json.routes.map((route) => route.path),
        flow.routes
      )
    } finally {
      cleanup(dir)
    }
  })
}

test('add flow names the packages its pages import that the app lacks', () => {
  const dir = makeProject({}, { installAzionUi: true })
  try {
    const run = cliJson(dir, 'add', 'flow/assistant', '--dry-run')
    assert.equal(run.code, 0, run.stderr)
    assert.ok(run.json.packages.includes('@tanstack/ai'))
    assert.deepEqual(run.json.written, [])
  } finally {
    cleanup(dir)
  }
})

test('add flow lists the flows, and an unknown flow fails', () => {
  const dir = makeProject({}, { installAzionUi: true })
  try {
    const list = cliJson(dir, 'add', 'flow')
    assert.equal(list.code, 0)
    assert.deepEqual(
      list.json.flows.map((flow) => flow.name),
      flows.map((flow) => flow.name)
    )
    const unknown = cli(dir, 'add', 'flow/nope')
    assert.equal(unknown.code, 1)
    assert.match(unknown.stderr, /Unknown flow "nope"/)
  } finally {
    cleanup(dir)
  }
})

test('add flow keeps a file the person changed unless --force', () => {
  const flow = flows[0]
  const page = flow.pages[0]
  const mine = '<template><p>mine</p></template>\n'
  const dir = makeProject({ [page]: mine }, { installAzionUi: true })
  try {
    const kept = cliJson(dir, 'add', `flow/${flow.name}`)
    assert.equal(kept.code, 0, kept.stderr)
    assert.deepEqual(kept.json.kept, [page])
    assert.ok(!kept.json.written.includes(page))
    assert.equal(readFileSync(join(dir, page), 'utf8'), mine)
    const text = cli(dir, 'add', `flow/${flow.name}`)
    assert.match(text.stdout, new RegExp(`kept ${page} .*--force`))
    const dry = cliJson(dir, 'add', `flow/${flow.name}`, '--force', '--dry-run')
    assert.deepEqual(dry.json.written, [])
    assert.equal(cli(dir, 'add', `flow/${flow.name}`, '--force').code, 0)
    assert.equal(readFileSync(join(dir, page), 'utf8'), readFileSync(join(DEMOS, page), 'utf8'))
  } finally {
    cleanup(dir)
  }
})

test('a second flow leaves the files the first one wrote unchanged', () => {
  const dir = makeProject({}, { installAzionUi: true })
  try {
    assert.equal(cliJson(dir, 'add', 'flow/resources').code, 0)
    const second = cliJson(dir, 'add', 'flow/settings')
    assert.equal(second.code, 0, second.stderr)
    assert.ok(second.json.unchanged.includes('src/pages/console-shell-page.vue'))
    assert.ok(second.json.unchanged.includes('src/lib/store.ts'))
    assert.ok(!second.json.written.includes('src/lib/store.ts'))
    assert.deepEqual(second.json.kept, [])
    const text = cli(dir, 'add', 'flow/settings')
    assert.doesNotMatch(text.stdout, /^wrote /m)
    assert.match(text.stdout, /unchanged \d+ file\(s\)/)
  } finally {
    cleanup(dir)
  }
})

test('the routes file puts the console 404 inside the console shell', () => {
  const dir = makeProject({}, { installAzionUi: true })
  try {
    assert.equal(cliJson(dir, 'add', 'flow/resources').code, 0)
    const index = readFileSync(join(dir, FLOW_ROUTES_INDEX), 'utf8')
    const shell = index.indexOf("path: '/console',")
    assert.ok(shell > 0)
    assert.ok(index.indexOf("path: ':path(.*)*'") > shell)
    assert.doesNotMatch(index, /path: '\/:path/)
    assert.match(index, /export default routes/)
    const text = readFileSync(join(dir, flowRoutesPath('resources')), 'utf8')
    assert.doesNotMatch(text, /path: '\/console',|console-shell-page|:path\(/)
    assert.match(text, /name: 'resource-delete',\n\s+components: \{\n\s+default: .*\n\s+dialog: /)
    assert.match(text, /tab: 'versions'/)
    assert.ok(existsSync(join(dir, 'src/pages/not-found-page.vue')))
  } finally {
    cleanup(dir)
  }
})

test('--page narrows a flow to some of its pages, and a later add grows its routes', () => {
  const dir = makeProject({}, { installAzionUi: true })
  try {
    const one = cliJson(dir, 'add', 'flow/settings', '--page', 'settings')
    assert.equal(one.code, 0, one.stderr)
    const pages = one.json.written.filter((file) => file.startsWith('src/pages/'))
    assert.deepEqual(pages.sort(), [
      'src/pages/ai-chat-name-dialog.vue',
      'src/pages/console-shell-page.vue',
      'src/pages/not-found-page.vue',
      'src/pages/settings-general-page.vue'
    ])
    assert.deepEqual(
      one.json.routes.map((route) => route.path),
      ['/console/settings']
    )
    const tab = cliJson(dir, 'add', 'flow/resources', '--page', 'resource-versions')
    assert.deepEqual(
      tab.json.routes.map((route) => route.path),
      [
        '/console/resources/:id',
        '/console/resources/:id/versions',
        '/console/resources/:id/build',
        '/console/resources/:id/deployments'
      ]
    )
    const more = cliJson(dir, 'add', 'flow/settings', '--page', '/console/settings/users')
    assert.ok(more.json.written.includes(flowRoutesPath('settings')))
    const routes = readFileSync(join(dir, flowRoutesPath('settings')), 'utf8')
    assert.match(routes, /name: 'settings',/)
    assert.match(routes, /name: 'settings-users',/)
    assert.doesNotMatch(routes, /settings-teams/)
    const unknown = cli(dir, 'add', 'flow/settings', '--page', 'nope')
    assert.equal(unknown.code, 1)
    assert.match(unknown.stderr, /has no page nope\. Pages: .*settings-users/)
  } finally {
    cleanup(dir)
  }
})

test('add flow keeps a routes file the person edited', () => {
  const dir = makeProject({}, { installAzionUi: true })
  try {
    assert.equal(cliJson(dir, 'add', 'flow/settings', '--page', 'settings').code, 0)
    const path = join(dir, flowRoutesPath('settings'))
    const edited = `${readFileSync(path, 'utf8')}export const EDITED = true\n`
    writeFileSync(path, edited)
    const run = cliJson(dir, 'add', 'flow/settings', '--page', 'settings-users')
    assert.equal(run.code, 0, run.stderr)
    assert.deepEqual(run.json.kept, [flowRoutesPath('settings')])
    assert.equal(readFileSync(path, 'utf8'), edited)
  } finally {
    cleanup(dir)
  }
})

test('add flow serves a create-vue app: src/router/index.ts with a default export', () => {
  const router = [
    "import { createRouter, createWebHistory } from 'vue-router'",
    '',
    'const router = createRouter({ history: createWebHistory(), routes: [] })',
    '',
    'export default router',
    ''
  ].join('\n')
  const dir = makeProject({ 'src/router/index.ts': router }, { installAzionUi: true })
  try {
    const run = cli(dir, 'add', 'flow/resources')
    assert.equal(run.code, 0, run.stderr)
    assert.match(
      run.stdout,
      /Register it once in src\/router\/index\.ts: import flowRoutes from '\.\/flows', add \.\.\.flowRoutes to routes/
    )
    assert.doesNotMatch(run.stdout, /default export/)
    assert.match(
      readFileSync(join(dir, 'src/lib/deploy-run.ts'), 'utf8'),
      /^import router from '\.\.\/router'$/m
    )
    assert.equal(readFileSync(join(dir, 'src/router/index.ts'), 'utf8'), router)
    const json = cliJson(dir, 'add', 'flow/resources')
    assert.equal(json.json.router, 'src/router/index.ts')
    assert.deepEqual(json.json.requires, [])
  } finally {
    cleanup(dir)
  }
})

test('add flow says when the app router has no default export', () => {
  const dir = makeProject(
    { 'src/router/index.ts': 'export const router = {}\n' },
    { installAzionUi: true }
  )
  try {
    const run = cli(dir, 'add', 'flow/resources')
    assert.match(run.stdout, /default export of src\/router\/index\.ts/)
  } finally {
    cleanup(dir)
  }
})

function createdApp(t, name) {
  const parent = mkdtempSync(join(tmpdir(), 'azion-ui-add-flow-'))
  t.after(() => rmSync(parent, { recursive: true, force: true }))
  const dir = join(parent, name)
  createStarter(dir, 'app', { source: DEMOS, init: false })
  mkdirSync(join(dir, 'node_modules', '@aziontech'), { recursive: true })
  symlinkSync(PKG_ROOT, join(dir, 'node_modules', '@aziontech', 'ui'), 'dir')
  symlinkSync(
    join(PKG_ROOT, '..', 'theme'),
    join(dir, 'node_modules', '@aziontech', 'theme'),
    'dir'
  )
  return dir
}

test('add flow installs into an app made with create and keeps its storage prefix', (t) => {
  const dir = createdApp(t, 'acme-console')
  const settings = join(dir, 'src/lib/settings.ts')
  assert.ok(readFileSync(settings, 'utf8').includes("'acme-console:'"))
  for (const id of ['flow/resources', 'flow/settings']) {
    const run = cliJson(dir, 'add', id)
    assert.equal(run.code, 0, run.stderr)
  }
  const text = readFileSync(settings, 'utf8')
  assert.ok(text.includes("'acme-console:'"))
  assert.ok(!text.includes('azion-ui-demos:'))
})

test('add flow keeps a file the person edited in an app made with create', (t) => {
  const dir = createdApp(t, 'acme-console')
  const settings = join(dir, 'src/lib/settings.ts')
  const edited = `${readFileSync(settings, 'utf8')}export const EDITED = true\n`
  writeFileSync(settings, edited)
  const run = cliJson(dir, 'add', 'flow/settings')
  assert.equal(run.code, 0, run.stderr)
  assert.deepEqual(run.json.kept, ['src/lib/settings.ts'])
  assert.equal(run.json.registered, true)
  assert.equal(readFileSync(settings, 'utf8'), edited)
  const forced = cliJson(dir, 'add', 'flow/settings', '--force')
  assert.equal(forced.code, 0, forced.stderr)
  const text = readFileSync(settings, 'utf8')
  assert.ok(!text.includes('EDITED'))
  assert.ok(text.includes("'acme-console:'"))
})
