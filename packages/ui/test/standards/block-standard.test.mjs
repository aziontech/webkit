import assert from 'node:assert/strict'
import test from 'node:test'

import {
  checkBlockShape,
  MAX_SUMMARY,
  sampleImports,
  VARIANT_EXCEPTIONS
} from '../../scripts/lib/block-standard.mjs'
import { readBlocks } from '../../scripts/lib/blocks.mjs'

const variants = (count) =>
  Array.from({ length: count }, (_, at) => ({ name: `State${at}`, summary: 'Use when it fails.' }))

test('a block shows 3 to 10 states, or says why not', () => {
  assert.deepEqual(checkBlockShape('a/b', { summary: 'A list.', variants: variants(3) }, {}), [])
  assert.deepEqual(checkBlockShape('a/b', { summary: 'A list.', variants: variants(10) }, {}), [])
  assert.equal(checkBlockShape('a/b', { summary: 'A list.', variants: variants(2) }, {}).length, 1)
  assert.equal(checkBlockShape('a/b', { summary: 'A list.', variants: variants(11) }, {}).length, 1)
  const reason = { 'a/b': 'a static page' }
  assert.deepEqual(checkBlockShape('a/b', { summary: 'A page.', variants: [] }, reason), [])
  assert.equal(
    checkBlockShape('a/b', { summary: 'A page.', variants: variants(4) }, reason).length,
    1
  )
})

test('the summary is short and every variant says when to use it', () => {
  const long = 'x'.repeat(MAX_SUMMARY + 1)
  assert.equal(checkBlockShape('a/b', { summary: long, variants: variants(3) }, {}).length, 1)
  const silent = [...variants(2), { name: 'Empty' }]
  assert.equal(checkBlockShape('a/b', { summary: 'A list.', variants: silent }, {}).length, 1)
})

test('a page that reads its sample at run time is caught, a type import is not', () => {
  assert.equal(sampleImports("import { sampleRows } from './sample'").length, 1)
  assert.equal(
    sampleImports("import {\n  sampleRows,\n  type Row\n} from '../lib/sample'").length,
    1
  )
  assert.equal(sampleImports("const { rows } = await import('./sample')").length, 1)
  assert.deepEqual(sampleImports("import type { Row } from './sample'"), [])
  assert.deepEqual(sampleImports("import { type Row } from './sample'"), [])
  assert.deepEqual(sampleImports("import { rows } from './lib/rows'"), [])
})

test('every exception names a real block and its reason', () => {
  const blocks = readBlocks(new URL('../..', import.meta.url).pathname)
  for (const [id, reason] of Object.entries(VARIANT_EXCEPTIONS)) {
    assert.ok(blocks[id], id)
    assert.ok(reason.length > 20, id)
  }
})
