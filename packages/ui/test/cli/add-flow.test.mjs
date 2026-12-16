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
import { resolveFlow } from '../../src/cli/demos.js'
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
      assert.deepEqual([...run.json.written].sort(), expected)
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
      assert.deepEqual(Object.keys(manifest.blocks).sort(), [...flow.blocks].sort())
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

test('add flow refuses to overwrite a changed file unless --force', () => {
  const flow = flows[0]
  const page = flow.pages[0]
  const dir = makeProject(
    { [page]: '<template><p>mine</p></template>\n' },
    { installAzionUi: true }
  )
  try {
    const refused = cli(dir, 'add', `flow/${flow.name}`)
    assert.equal(refused.code, 1)
    assert.match(refused.stderr, /--force/)
    assert.equal(readFileSync(join(dir, page), 'utf8'), '<template><p>mine</p></template>\n')
    const dry = cliJson(dir, 'add', `flow/${flow.name}`, '--force', '--dry-run')
    assert.deepEqual(dry.json.written, [])
    assert.equal(cli(dir, 'add', `flow/${flow.name}`, '--force').code, 0)
    assert.equal(readFileSync(join(dir, page), 'utf8'), readFileSync(join(DEMOS, page), 'utf8'))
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

test('add flow still refuses a file the person edited in an app made with create', (t) => {
  const dir = createdApp(t, 'acme-console')
  const settings = join(dir, 'src/lib/settings.ts')
  const edited = `${readFileSync(settings, 'utf8')}export const EDITED = true\n`
  writeFileSync(settings, edited)
  const run = cliJson(dir, 'add', 'flow/settings')
  assert.notEqual(run.code, 0)
  assert.match(`${run.stdout}${run.stderr}`, /src\/lib\/settings\.ts/)
  assert.equal(readFileSync(settings, 'utf8'), edited)
  const forced = cliJson(dir, 'add', 'flow/settings', '--force')
  assert.equal(forced.code, 0, forced.stderr)
  const text = readFileSync(settings, 'utf8')
  assert.ok(!text.includes('EDITED'))
  assert.ok(text.includes("'acme-console:'"))
})
