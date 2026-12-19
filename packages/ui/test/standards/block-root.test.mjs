import { test } from 'node:test'
import assert from 'node:assert/strict'

import { readBlocks } from '../../scripts/lib/blocks.mjs'
import {
  checkBlockMarks,
  markBlockRoots,
  missingBlockMarks,
  rootSources
} from '../../scripts/lib/block-root.mjs'

const PKG_ROOT = new URL('../..', import.meta.url).pathname

test('every block root carries data-block with its id', () => {
  assert.deepEqual(checkBlockMarks(readBlocks(PKG_ROOT)), [])
})

test('a root with no data-block, or another block id, is reported', () => {
  const sfc =
    '<template>\n  <div v-if="a" data-block="view/view-card" />\n  <section v-else />\n</template>\n'
  assert.deepEqual(missingBlockMarks(sfc, 'view/view-table'), [
    '<div> has data-block="view/view-card"',
    '<section> has no data-block'
  ])
  assert.deepEqual(missingBlockMarks('<template>\n  <slot />\n</template>\n', 'x/y'), [
    'no root element'
  ])
})

test('markBlockRoots marks every branch of the root, and a slot root is left alone', () => {
  const sfc = '<template>\n  <div v-if="a" />\n  <Card v-else />\n</template>\n'
  const marked = markBlockRoots(sfc, 'detail/detail-resource')
  assert.deepEqual(missingBlockMarks(marked, 'detail/detail-resource'), [])
})

test('a variant that renders the page needs no mark of its own, one that renders a part marks the part', () => {
  const page = '/blocks/a/a-b/a-b.vue'
  const renderPage =
    "<script setup>\nimport AB, { type P } from '../a-b.vue'\n</script>\n<template>\n  <AB />\n</template>\n"
  assert.deepEqual(rootSources(renderPage, '/blocks/a/a-b/variants/x.vue', page), [])
  const renderPart =
    "<script setup>\nimport Frame from '../parts/frame.vue'\n</script>\n<template>\n  <Frame />\n</template>\n"
  assert.deepEqual(rootSources(renderPart, '/blocks/a/a-b/variants/x.vue', page), [
    '/blocks/a/a-b/parts/frame.vue'
  ])
})
