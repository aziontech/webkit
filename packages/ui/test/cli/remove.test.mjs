import { test } from 'node:test'
import assert from 'node:assert/strict'
import { existsSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'

import { expectedCopies } from './lib/block-copy.mjs'
import { cleanup, cli, cliJson, makeProject } from './lib/cli-project.mjs'

const BLOCK = 'create/create-hub'
const HUB_FILES = [...expectedCopies(BLOCK).values()].sort()
const CONNECTED_FILES = [...expectedCopies(BLOCK, { variant: 'Connected' }).values()].sort()
const manifestOf = (dir) => JSON.parse(readFileSync(join(dir, 'azion-ui.blocks.json'), 'utf8'))

test('remove deletes every file of a copied block, its guidelines and its manifest entry', () => {
  const dir = makeProject()
  try {
    assert.equal(cli(dir, 'add', BLOCK, '--variant', 'connected', '--with-guidelines').code, 0)
    assert.ok(CONNECTED_FILES.includes('src/views/create-hub-connected.vue'))
    const copied = [...CONNECTED_FILES, 'src/views/create-hub.guidelines.md']
    for (const path of copied) assert.ok(existsSync(join(dir, path)), path)
    writeFileSync(join(dir, 'src/views/create-hub.vue'), '<template><p>edited</p></template>\n')

    const r = cli(dir, 'remove', 'create-hub')
    assert.equal(r.code, 0, r.stderr)
    for (const path of copied) assert.ok(!existsSync(join(dir, path)), `${path} is left`)
    assert.equal(manifestOf(dir).blocks[BLOCK], undefined)
    assert.match(r.stdout, /deleted src\/views\/create-hub\.vue/)
  } finally {
    cleanup(dir)
  }
})

test('remove --dry-run deletes nothing and lists what it would delete', () => {
  const dir = makeProject()
  try {
    assert.equal(cli(dir, 'add', BLOCK).code, 0)
    const before = readFileSync(join(dir, 'azion-ui.blocks.json'), 'utf8')
    const r = cli(dir, 'remove', BLOCK, '--dry-run')
    assert.equal(r.code, 0, r.stderr)
    assert.match(r.stdout, /would delete src\/views\/create-hub\.vue/)
    assert.match(r.stdout, /Dry run/)
    assert.ok(existsSync(join(dir, 'src/views/create-hub.vue')))
    assert.equal(readFileSync(join(dir, 'azion-ui.blocks.json'), 'utf8'), before)
  } finally {
    cleanup(dir)
  }
})

test('remove by path drops one file and keeps the rest of the block', () => {
  const dir = makeProject()
  try {
    assert.equal(cli(dir, 'add', BLOCK, '--variant', 'connected').code, 0)
    const r = cli(dir, 'remove', 'src/views/create-hub-connected.vue')
    assert.equal(r.code, 0, r.stderr)
    assert.ok(!existsSync(join(dir, 'src/views/create-hub-connected.vue')))
    assert.ok(existsSync(join(dir, 'src/views/create-hub.vue')))
    const paths = manifestOf(dir).blocks[BLOCK].files.map((file) => file.path)
    assert.deepEqual(
      [...paths].sort(),
      CONNECTED_FILES.filter((path) => path !== 'src/views/create-hub-connected.vue')
    )
    for (const path of paths) assert.ok(existsSync(join(dir, path)), path)
  } finally {
    cleanup(dir)
  }
})

test('remove names the app files that still import the block', () => {
  const dir = makeProject()
  try {
    assert.equal(cli(dir, 'add', BLOCK).code, 0)
    writeFileSync(
      join(dir, 'src/router.ts'),
      "export const routes = [{ path: '/create', component: () => import('./views/create-hub.vue') }]\n"
    )
    const { json } = cliJson(dir, 'remove', BLOCK)
    assert.deepEqual(json.importers, [{ file: 'src/router.ts', imports: './views/create-hub.vue' }])
    assert.deepEqual(json.removed.sort(), HUB_FILES)
  } finally {
    cleanup(dir)
  }
})

test('remove names an importer that uses the @ alias add suggests, and ~ in a Nuxt app', () => {
  const dir = makeProject({
    'tsconfig.json': JSON.stringify({ compilerOptions: { paths: { '@/*': ['./src/*'] } } })
  })
  const nuxt = makeProject({ 'nuxt.config.ts': 'export default {}\n', 'app/app.vue': '' })
  try {
    assert.equal(cli(dir, 'add', BLOCK).code, 0)
    writeFileSync(
      join(dir, 'src/router.ts'),
      "export const routes = [{ path: '/create', component: () => import('@/views/create-hub.vue') }]\n"
    )
    assert.deepEqual(cliJson(dir, 'remove', BLOCK, '--dry-run').json.importers, [
      { file: 'src/router.ts', imports: '@/views/create-hub.vue' }
    ])

    assert.equal(cli(nuxt, 'add', BLOCK).code, 0)
    writeFileSync(
      join(nuxt, 'app/app.vue'),
      "<script setup>\nimport CreateHub from '~/views/create-hub.vue'\n</script>\n"
    )
    assert.deepEqual(cliJson(nuxt, 'remove', BLOCK, '--dry-run').json.importers, [
      { file: 'app/app.vue', imports: '~/views/create-hub.vue' }
    ])
  } finally {
    cleanup(dir)
    cleanup(nuxt)
  }
})

test('remove of a block that was never copied fails and names what is recorded', () => {
  const dir = makeProject()
  try {
    assert.equal(cli(dir, 'add', BLOCK).code, 0)
    const r = cli(dir, 'remove', 'auth/auth-sign-in')
    assert.equal(r.code, 1)
    assert.match(
      r.stderr,
      /not recorded in azion-ui\.blocks\.json \(recorded: create\/create-hub\)/
    )
  } finally {
    cleanup(dir)
  }
})

test('remove never deletes a manifest path that resolves outside the project', () => {
  const dir = makeProject()
  const outside = join(dir, '..', `outside-${process.pid}-${Date.now()}.txt`)
  try {
    assert.equal(cli(dir, 'add', BLOCK).code, 0)
    writeFileSync(outside, 'keep me\n')
    const manifest = manifestOf(dir)
    manifest.blocks[BLOCK].files.push({ path: `../${outside.split('/').at(-1)}` })
    writeFileSync(join(dir, 'azion-ui.blocks.json'), `${JSON.stringify(manifest, null, 2)}\n`)

    const r = cli(dir, 'remove', BLOCK)
    assert.equal(r.code, 0, r.stderr)
    assert.ok(existsSync(outside), 'the file outside the project was deleted')
    assert.match(r.stdout, /outside the project, left in place/)
    for (const path of HUB_FILES) assert.ok(!existsSync(join(dir, path)), `${path} is left`)
  } finally {
    rmSync(outside, { force: true })
    cleanup(dir)
  }
})
