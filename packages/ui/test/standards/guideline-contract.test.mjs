import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { test } from 'node:test'
import { fileURLToPath } from 'node:url'

import { readBlocks } from '../../scripts/lib/blocks.mjs'
import { checkContract, checkGuidelineContracts } from '../../scripts/lib/guideline-contract.mjs'
import {
  checkBlockMetaText,
  checkGuidelineText,
  checkGuidelineTexts,
  checkSourceText
} from '../../scripts/lib/guideline-text.mjs'

const PKG = resolve(dirname(fileURLToPath(import.meta.url)), '../..')
const blocks = readBlocks(PKG)

const contracts = {
  'view-x.vue': {
    props: ['rows', 'labels'],
    models: ['modelValue', 'openKeys'],
    events: ['row-action'],
    slots: ['header'],
    payloads: { 'row-action': { min: 2, max: 2 } }
  }
}
const page = (rows, event = '| `row-action` | `(event: Event, id: string)` | x |') => `## Props

| Prop | Type | Use |
| --- | --- | --- |
${rows}

## Events

| Event | Payload | Use |
| --- | --- | --- |
${event}

| Slot | Use |
| --- | --- |
| \`header\` | x |
`
const RIGHT =
  '| `rows` | `Row[]` | x |\n| `labels` | `Labels` | x |\n| `v-model` | `string` | x |\n| `v-model:open-keys` | `string[]` | x |'
const contract = (markdown) =>
  checkContract('view/view-x', { markdown, primary: 'view-x.vue', contracts })

test('a guideline that names every prop, model, event and slot of the page passes', () => {
  assert.deepEqual(contract(page(RIGHT)), [])
})

test('a prop the page does not declare fails with its line', () => {
  const errors = contract(page(`${RIGHT}\n| \`items\` | \`Row[]\` | x |`))
  assert.equal(errors.length, 1)
  assert.match(errors[0], /guidelines\.md:9: `items` is in the Prop table/)
})

test('a page prop with no row fails, labels included', () => {
  const errors = contract(page(RIGHT.replace('| `labels` | `Labels` | x |\n', '')))
  assert.deepEqual(errors, [
    'blocks/view/view-x/guidelines.md: no table row for the prop `labels` of view-x.vue'
  ])
})

test('a renamed event and a payload with the wrong number of arguments fail', () => {
  assert.equal(contract(page(RIGHT, '| `row-click` | `(event: Event)` | x |')).length, 2)
  assert.match(
    contract(page(RIGHT, '| `row-action` | `(id: string)` | x |'))[0],
    /carries 2 argument\(s\)/
  )
})

const block = (guidelines) => ({ name: 'ViewX', primary: 'Default', variants: [], guidelines })
const known = new Set(['ViewX', 'DataTable'])
const text = (guidelines) => checkGuidelineText('view/view-x', block(guidelines), known)

test('plain guideline text passes', () => {
  assert.deepEqual(
    text(
      "# ViewX\n\n## Building blocks\n\n### A. Rows — `DataTable`\n\nA `ghost` button; every file by path (`src/index.js`).\n\n## Don't\n\n- Don't hide the filter.\n\n## Related\n\n- `view/view-card`: cards\n"
    ),
    []
  )
})

for (const [name, body] of [
  ['another title', '# View table\n'],
  ['a decision id', '# ViewX\n\nThe row stays open (decision F12-PV-13).\n'],
  ['a file npm does not ship', '# ViewX\n\nSee `contributing/rules/blocks.md`.\n'],
  ['a retired look', '# ViewX\n\nA transparent small `Button`.\n'],
  ['an unknown component', '# ViewX\n\nConfirm in an `AlertDialog`.\n'],
  ['an unlettered building block', '# ViewX\n\n## Building blocks\n\n### Rows\n'],
  ["a Don't that reads as a Do", "# ViewX\n\n## Don't\n\n- Hide the filter.\n"],
  ['a repeated Related line', '# ViewX\n\n## Related\n\n- `view/a`: x\n- `view/a`: y\n']
])
  test(`guideline text with ${name} fails`, () => {
    assert.equal(text(body).length, 1, text(body).join('\n'))
  })

test('a block.json summary with a decision id fails', () => {
  assert.equal(checkBlockMetaText('view/view-x', { summary: 'Rows (decision BB-21).' }).length, 1)
  assert.deepEqual(checkBlockMetaText('view/view-x', { summary: 'Rows of a table.' }), [])
})

test('every block guideline names the real surface of its page', () => {
  assert.deepEqual(checkGuidelineContracts(blocks, resolve(PKG, 'blocks')), [])
})

test('every block guideline and block.json text names real components and shipped files', () => {
  const exportKeys = Object.keys(
    JSON.parse(readFileSync(resolve(PKG, 'package.json'), 'utf8')).exports
  )
  assert.deepEqual(checkGuidelineTexts(blocks, exportKeys), [])
})

test('a note about a pending backend fails, in the guidelines and in a file of the block', () => {
  const notes = [
    '## Live on API v6',
    '| `rows` | `GET`, path not pinned yet |',
    'Two lists, per the review.',
    'When v6 has no such field, leave it out.'
  ]
  for (const note of notes) {
    const [error, ...rest] = checkGuidelineText('view/view-x', { guidelines: note })
    assert.deepEqual(rest, [], note)
    assert.match(error, /guidelines\.md:1: names an API version or a backend/, note)
  }
  const files = { 'azion-x.ts': '/** The names are not pinned yet. */', 'sample.ts': 'vite v6.0.7' }
  assert.equal(checkSourceText('view/view-x', { files }).length, 1)
  const own = 'Leave `editor` out: the time renders without an avatar. An IPv6 address fits.'
  assert.deepEqual(checkGuidelineText('view/view-x', { guidelines: own }), [])
  assert.deepEqual(checkSourceText('view/view-x', { files: { 'azion-x.ts': own } }), [])
})
