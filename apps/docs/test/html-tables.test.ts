import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'

import { splitTables } from '../src/lib/html-tables.ts'

const TABLE = '<table><thead><tr><th>A</th></tr></thead><tbody><tr><td>b</td></tr></tbody></table>'
const htmlOf = (html: string) =>
  splitTables(html).map((part) => (part.kind === 'html' ? part.html : 'TABLE'))

test('a table inside a list item leaves a whole list on each side', () => {
  assert.deepEqual(htmlOf(`<ul><li>one</li><li>two${TABLE}</li><li>three</li></ul>`), [
    '<ul><li>one</li><li>two</li></ul>',
    'TABLE',
    '<ul><li>three</li></ul>'
  ])
  assert.deepEqual(htmlOf(`<ul><li>two${TABLE}<p>more</p></li><li>three</li></ul>`), [
    '<ul><li>two</li></ul>',
    'TABLE',
    '<ul><li class="list-none"><p>more</p></li><li>three</li></ul>'
  ])
})

test('a table outside a list splits the page and keeps its text as it is', () => {
  assert.deepEqual(htmlOf(`<p>x</p>${TABLE}<p>y</p>`), ['<p>x</p>', 'TABLE', '<p>y</p>'])
  assert.deepEqual(htmlOf(TABLE), ['TABLE'])
})

test('a table that ends its list leaves no empty list behind', () => {
  assert.deepEqual(htmlOf(`<ul><li>two${TABLE}</li></ul>`), ['<ul><li>two</li></ul>', 'TABLE'])
})

test('a table in the written docs waits for the viewport before it hydrates', () => {
  const source = readFileSync(new URL('../src/components/doc-html.vue', import.meta.url), 'utf8')
  assert.match(
    source,
    /loader: \(\) => import\('\.\/doc-table\.vue'\),\s*hydrate: hydrateOnVisible\(/
  )
})
