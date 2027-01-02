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
import { tmpdir } from 'node:os'
import { dirname, join, posix, resolve } from 'node:path'
import test from 'node:test'

import { blockDrift, checksum } from '../../src/cli/blocks.js'
import { localImports } from '../../src/cli/blocks/imports.js'
import { createStarter } from '../../src/cli/create.js'
import { applyAddFlow, planAddFlow } from '../../src/cli/flows.js'
import { resolveAzionUi } from '../../src/cli/source.js'
import { cleanup, cli, cliJson, makeProject, PKG_ROOT } from './lib/cli-project.mjs'

const FLOW = 'flow/resources'
const BLOCK = 'detail/detail-resource'
const PAGE = 'src/pages/resource-page.vue'
const SAMPLE = 'src/views/detail-resource.sample.ts'

const app = (files = {}) => makeProject(files, { installAzionUi: true })
const text = (dir, path) => readFileSync(join(dir, path), 'utf8')
const manifestOf = (dir) => JSON.parse(text(dir, 'azion-ui.blocks.json'))
const strict = (dir) => blockDrift(dir, resolveAzionUi(dir), { strict: true })

const sourceTree = (dir) =>
  Object.fromEntries(
    readdirSync(join(dir, 'src'), { recursive: true, withFileTypes: true })
      .filter((entry) => entry.isFile())
      .map((entry) => join(entry.parentPath, entry.name))
      .sort()
      .map((path) => [path.slice(dir.length + 1), readFileSync(path, 'utf8')])
  )

function add(dir, ...args) {
  const run = cliJson(dir, 'add', ...args)
  assert.equal(run.code, 0, run.stderr + run.stdout)
  return run.json
}

function copiesPerSource(dir) {
  const copies = new Map()
  for (const { files } of Object.values(manifestOf(dir).blocks)) {
    for (const { source, path } of files) copies.set(source, new Set(copies.get(source)).add(path))
  }
  return [...copies].filter(([, paths]) => paths.size > 1).map(([source]) => source)
}

function assertOneWholeCopy(dir) {
  assert.deepEqual(copiesPerSource(dir), [])
  assert.deepEqual(strict(dir), [])
  for (const [path, content] of Object.entries(sourceTree(dir))) {
    for (const [, spec] of content.matchAll(/(?:from |import\()'(\.[^']+)'/g)) {
      if (/\/router$/.test(spec)) continue
      const target = join(dir, posix.join(dirname(path), spec))
      assert.ok(
        ['', '.ts', '.vue'].some((ext) => existsSync(target + ext)),
        `${path} imports ${spec}`
      )
      assert.ok(!spec.endsWith('.ts'), `${path} imports ${spec}`)
    }
  }
}

test('a flow added after a block uses the copy the app has', () => {
  const dir = app()
  try {
    add(dir, BLOCK)
    const before = sourceTree(dir)
    const report = add(dir, FLOW)
    assert.ok(report.reused.includes('src/views/detail-resource.vue'))
    assert.ok(!existsSync(join(dir, 'src/blocks/detail-resource.vue')))
    for (const [path, content] of Object.entries(before)) assert.equal(text(dir, path), content)
    assertOneWholeCopy(dir)
    const again = add(dir, FLOW)
    assert.deepEqual(again.written, [])
  } finally {
    cleanup(dir)
  }
})

test('a block added after a flow joins the copy of the flow', () => {
  const dir = app()
  try {
    add(dir, FLOW)
    const before = sourceTree(dir)
    const report = add(dir, BLOCK)
    assert.ok(report.files.every((file) => file.path.startsWith('src/blocks/')))
    for (const [path, content] of Object.entries(before)) assert.equal(text(dir, path), content)
    assertOneWholeCopy(dir)
  } finally {
    cleanup(dir)
  }
})

test('a block added to an app made with create joins the copy of its template', (t) => {
  const parent = mkdtempSync(join(tmpdir(), 'azion-ui-flow-and-block-'))
  t.after(() => rmSync(parent, { recursive: true, force: true }))
  const dir = join(parent, 'acme')
  createStarter(dir, 'app', { source: resolve(PKG_ROOT, '../../apps/demos'), init: false })
  mkdirSync(join(dir, 'node_modules/@aziontech'), { recursive: true })
  symlinkSync(PKG_ROOT, join(dir, 'node_modules/@aziontech/ui'), 'dir')
  const before = sourceTree(dir)
  add(dir, BLOCK)
  for (const [path, content] of Object.entries(before)) assert.equal(text(dir, path), content)
  assert.deepEqual(copiesPerSource(dir), [])
  assert.deepEqual(strict(dir), [])
})

test('--dest still puts a second copy where the person asks', () => {
  const dir = app()
  try {
    add(dir, FLOW)
    add(dir, BLOCK, '--dest', 'src/mine')
    assert.ok(existsSync(join(dir, 'src/mine/detail-resource.vue')))
    assert.ok(existsSync(join(dir, 'src/blocks/detail-resource.vue')))
    assert.deepEqual(strict(dir), [])
  } finally {
    cleanup(dir)
  }
})

test('a block file the person edited is kept by the flow, and --force replaces it', () => {
  const dir = app()
  try {
    add(dir, BLOCK)
    const edited = `${text(dir, SAMPLE)}export const MINE = true\n`
    writeFileSync(join(dir, SAMPLE), edited)
    const dry = add(dir, FLOW, '--dry-run')
    assert.deepEqual(dry.kept, [SAMPLE])
    assert.ok(!existsSync(join(dir, PAGE)))
    assert.deepEqual(add(dir, FLOW).kept, [SAMPLE])
    assert.equal(text(dir, SAMPLE), edited)
    assert.deepEqual(
      strict(dir).map((finding) => finding.file),
      [SAMPLE]
    )
    assert.equal(cli(dir, 'diff', SAMPLE).code, 1)
    add(dir, FLOW, '--force')
    assert.doesNotMatch(text(dir, SAMPLE), /MINE/)
    assertOneWholeCopy(dir)
  } finally {
    cleanup(dir)
  }
})

test('a block file an earlier version copied is updated where it is', () => {
  const dir = app()
  try {
    add(dir, BLOCK)
    const manifest = manifestOf(dir)
    const old = 'export const old = true\n'
    writeFileSync(join(dir, SAMPLE), old)
    const record = manifest.blocks[BLOCK].files.find((file) => file.path === SAMPLE)
    record.checksum = checksum(old)
    writeFileSync(join(dir, 'azion-ui.blocks.json'), JSON.stringify(manifest))
    const plan = planAddFlow(dir, FLOW)
    assert.equal(plan.files.find((file) => file.path === SAMPLE).status, 'update')
    applyAddFlow(dir, plan)
    assertOneWholeCopy(dir)
  } finally {
    cleanup(dir)
  }
})

test('an app that has both copies from an earlier version keeps them', () => {
  const dir = app()
  try {
    add(dir, FLOW)
    add(dir, BLOCK, '--dest', 'src/views')
    const before = sourceTree(dir)
    assert.deepEqual(add(dir, FLOW).written, [])
    assert.deepEqual(sourceTree(dir), before)
    assert.deepEqual(strict(dir), [])
  } finally {
    cleanup(dir)
  }
})

test('remove names the pages of the flow that use the block', () => {
  const dir = app()
  try {
    add(dir, BLOCK)
    add(dir, FLOW)
    const plan = cliJson(dir, 'remove', BLOCK, '--dry-run').json
    assert.ok(plan.files.every((file) => file.path.startsWith('src/views/')))
    assert.ok(plan.importers.some((hit) => hit.file.startsWith('src/pages/')))
  } finally {
    cleanup(dir)
  }
})

test('adding the same block again, where the app has it, changes nothing', () => {
  const dir = app()
  try {
    add(dir, BLOCK, '--dest', 'src/screens/Resource.vue')
    const before = sourceTree(dir)
    const again = add(dir, BLOCK)
    assert.deepEqual(again.written, ['azion-ui.blocks.json'])
    assert.deepEqual(sourceTree(dir), before)
    rmSync(join(dir, 'src/screens'), { recursive: true })
    mkdirSync(join(dir, 'src/views'), { recursive: true })
    assert.equal(add(dir, BLOCK).files[0].path, 'src/views/detail-resource.vue')
  } finally {
    cleanup(dir)
  }
})

test('an import of a file with a dot in its name keeps its form', () => {
  const content = "import { a } from './view.sample'\nimport B from './b.vue'\n"
  const targets = {
    'src/blocks/view.sample.ts': 'src/a/view.sample.ts',
    'src/blocks/b.vue': 'src/a/b.vue'
  }
  assert.deepEqual(localImports(content, 'src/blocks/page.vue', targets, 'src/blocks/page.vue'), {
    './view.sample': '../a/view.sample',
    './b.vue': '../a/b.vue'
  })
})
