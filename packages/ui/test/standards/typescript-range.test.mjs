import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'

import { lowestVersion } from '../../scripts/test-support-matrix.mjs'
import { rangeAdmits, TYPESCRIPT_RANGE } from '../../src/cli/toolchain.js'

const read = (path) => readFileSync(new URL(path, import.meta.url), 'utf8')
const { peerDependencies, peerDependenciesMeta } = JSON.parse(read('../../package.json'))
const range = peerDependencies.typescript

test('TypeScript is an optional peer dependency', () => {
  assert.ok(range)
  assert.equal(peerDependenciesMeta.typescript?.optional, true)
})

test('the support matrix starts at the lowest version of the peer range', () => {
  assert.equal(lowestVersion('typescript', '^6.0.2'), '6.0.2')
  assert.throws(() => lowestVersion('typescript', '>=6'), /not a caret range/)
  assert.ok(rangeAdmits(range, lowestVersion('typescript', range)))
})

test('the range leaves out 5.x and 7.x', () => {
  assert.equal(rangeAdmits(range, '5.9.3'), false)
  assert.equal(rangeAdmits(range, '7.1.2'), false)
})

test('init installs a TypeScript the peer range admits', () => {
  assert.ok(rangeAdmits(range, lowestVersion('typescript', TYPESCRIPT_RANGE)))
})

test('the README names the lowest supported version', () => {
  assert.ok(
    read('../../README.md').includes(`TypeScript ${lowestVersion('typescript', range)} or later`)
  )
})
