import assert from 'node:assert/strict'
import { existsSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import test from 'node:test'

import { buildDemosIndex } from '../../scripts/lib/demos-index.mjs'
import { STARTERS_DIR, starterFiles, TEMPLATES } from '../../src/cli/create.js'
import { readFlowDeclarations, resolveFlow } from '../../src/cli/demos.js'
import { PKG_ROOT } from './lib/cli-project.mjs'

const DEMOS = join(PKG_ROOT, '../../apps/demos')
const REPO_PATH =
  /(?:^|[\s"'`(])(?:\.\.\/|apps\/|packages\/|contributing\/|scripts\/|\.github\/|lint-canaries\/)/

function strings(value, path = '$', out = []) {
  if (typeof value === 'string') out.push([path, value])
  else if (Array.isArray(value)) value.forEach((item, i) => strings(item, `${path}[${i}]`, out))
  else if (value && typeof value === 'object')
    for (const [key, item] of Object.entries(value)) strings(item, `${path}.${key}`, out)
  return out
}

function shippedStarterFiles() {
  const files = new Set()
  for (const template of Object.keys(TEMPLATES))
    for (const file of starterFiles(DEMOS, template).keys()) files.add(file)
  for (const flow of readFlowDeclarations(DEMOS)) {
    const resolved = resolveFlow(DEMOS, flow)
    for (const file of [...resolved.pages, ...resolved.blockFiles, ...resolved.glue])
      files.add(file)
  }
  return files
}

function repoPaths(index) {
  return strings(index).filter(([, value]) => REPO_PATH.test(value))
}

test('the demo index holds no repository path', () => {
  assert.deepEqual(repoPaths(buildDemosIndex()), [])
})

test('the repository path check fails a test that names a repository file', () => {
  const index = {
    routes: [{ tests: [{ kind: 'visual', file: 'apps/visual/tests/demos.spec.ts' }] }]
  }
  assert.deepEqual(repoPaths(index), [
    ['$.routes[0].tests[0].file', 'apps/visual/tests/demos.spec.ts']
  ])
})

test('tests name their suite by id, never by file', () => {
  for (const route of buildDemosIndex().routes)
    for (const entry of route.tests) {
      assert.deepEqual(Object.keys(entry).sort(), ['id', 'kind'], route.path)
      assert.ok(['agent-task', 'visual'].includes(entry.kind), route.path)
      assert.ok(!entry.id.includes('/'), `${route.path} names ${entry.id}`)
    }
})

test('every route file and flow page resolves under sources in the package', () => {
  const index = buildDemosIndex()
  assert.equal(index.sources, STARTERS_DIR)
  const shipped = shippedStarterFiles()
  const pointers = [
    ...index.routes.flatMap((route) => route.files),
    ...index.flows.flatMap((flow) => flow.pages)
  ]
  assert.ok(pointers.length > 0)
  for (const file of new Set(pointers)) {
    assert.ok(shipped.has(file), `${index.sources}/${file} is not copied into the package`)
    assert.ok(existsSync(join(DEMOS, file)), `${file} is not in the demos app`)
  }
})

test('every block docs path is a docs site path', () => {
  for (const route of buildDemosIndex().routes)
    for (const block of route.blocks) assert.equal(block.docs, `/blocks/${block.id}`)
})

test('the shipped catalog/demos.json holds no repository path', () => {
  const shipped = JSON.parse(readFileSync(join(PKG_ROOT, 'catalog/demos.json'), 'utf8'))
  assert.deepEqual(repoPaths(shipped), [])
})
