import assert from 'node:assert/strict'
import { test } from 'node:test'

import { classesOf, firstPaintCss, linkFirstPaint } from '../scripts/lib/first-paint.mjs'

const classes = classesOf('<p class="a [&amp;_x]:b">x</p><b class="c">y</b>')
const kept = (css: string) => firstPaintCss(css, classes)

test('reads the classes of a page, entities decoded', () => {
  assert.deepEqual([...classes], ['a', '[&_x]:b', 'c'])
})

test('keeps what can match and drops what cannot', () => {
  assert.equal(kept('.a{x:1}.z{x:2}'), '.a{x:1}')
  assert.equal(kept('html,.z{x:1}'), 'html{x:1}')
  assert.equal(kept('.a .z{x:1}'), '')
  assert.equal(kept('.a:hover{x:1}'), '.a:hover{x:1}')
  assert.equal(kept('.\\[\\&_x\\]\\:b{x:1}'), '.\\[\\&_x\\]\\:b{x:1}')
})

test('reads selector lists inside :is, :where and :not', () => {
  assert.equal(kept(':where(.a,.z) p{x:1}'), ':where(.a,.z) p{x:1}')
  assert.equal(kept(':is(.z) p{x:1}'), '')
  assert.equal(kept('p:not(.z){x:1}'), 'p:not(.z){x:1}')
})

test('empties no layer statement or keyframes, and drops an at-rule left empty', () => {
  assert.equal(kept('@layer base,utilities;'), '@layer base,utilities;')
  assert.equal(kept('@media print{.z{x:1}}'), '')
  assert.equal(kept('@keyframes k{0.5%{x:1}}'), '@keyframes k{0.5%{x:1}}')
})

test('links the first-paint sheet in place of the full one', () => {
  assert.equal(
    linkFirstPaint('<link rel="stylesheet" href="/docs.css">'),
    '<link rel="stylesheet" href="/first-paint.css">'
  )
  assert.throws(() => linkFirstPaint('<head></head>'))
})
