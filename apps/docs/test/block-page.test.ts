import assert from 'node:assert/strict'
import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { test } from 'node:test'
import { fileURLToPath } from 'node:url'

import { guidelineApi, readBlockApi } from '../plugins/block-api.ts'
import { buildBlock } from '../plugins/block-doc.ts'
import { AZION_UI, packageContent, readBlocks } from '../plugins/paths.ts'
import { pictureDrift, statePictures } from '../scripts/lib/state-pictures.mjs'
import { BLOCK_STATE_PICTURE, blockStatePicture } from '../src/lib/block-thumbnails.ts'
import { webpSize } from './lib/webp.ts'

const PUBLIC = fileURLToPath(new URL('../public/', import.meta.url))
const BLOCKS = packageContent(AZION_UI, 'blocks')
const MAX_BYTES = 48 * 1024

test('the API of every block names and types each prop, model, event and slot', async () => {
  const findings: string[] = []
  for (const block of readBlocks()) {
    const { api } = await buildBlock(block.dir)
    if (!api.props.length) findings.push(`${block.dir}: no props`)
    for (const [kind, rows] of Object.entries(api)) {
      for (const row of rows)
        if (!row.name || (kind !== 'slots' && !row.type))
          findings.push(`${block.dir}: ${kind} ${row.name || '(no name)'}`)
      if (new Set(rows.map((row) => row.name)).size !== rows.length)
        findings.push(`${block.dir}: a name is listed twice in ${kind}`)
    }
  }
  assert.deepEqual(findings, [])
})

test('the API rows are the props the block page declares', () => {
  for (const block of readBlocks()) {
    const file = join(BLOCKS, block.dir, block.primary.file)
    const source = readFileSync(file, 'utf8')
    const names = readBlockApi(file).props.map((row) => row.name)
    for (const [, name] of source.matchAll(/\bprops\.(\w+)/g))
      assert.ok(names.includes(name as string), `${block.dir}: props.${name} is not in the API`)
  }
})

test('a guideline Data table gives a row its description when the type has none', () => {
  const written = guidelineApi(
    [
      '## Data',
      '',
      '| Prop | Type | What |',
      '| --- | --- | --- |',
      '| `loading` | `boolean` | Shows the skeleton. |',
      ''
    ].join('\n')
  )
  assert.equal(written.get('loading'), 'Shows the skeleton.')
})

test('a block page lists its states, and only the states after the first need pictures', () => {
  const blocks = [
    { id: 'page/one', states: [{ slug: 'default' }] },
    { id: 'view/two', states: [{ slug: 'default' }, { slug: 'empty' }] }
  ]
  const files = statePictures(blocks).map((picture) => picture.file)
  assert.deepEqual(files, [
    blockStatePicture('view/two', 'empty', 'light'),
    blockStatePicture('view/two', 'empty', 'dark')
  ])
  assert.deepEqual(pictureDrift(statePictures(blocks), [files[0] as string, 'old.webp']), {
    missing: [files[1]],
    orphans: ['old.webp']
  })
})

test('a state without a picture is marked, so its card shows the placeholder', async () => {
  for (const block of readBlocks()) {
    const doc = await buildBlock(block.dir)
    for (const state of doc.states) {
      const held = (['light', 'dark'] as const).every((theme) =>
        existsSync(join(PUBLIC, blockStatePicture(block.id, state.slug, theme)))
      )
      assert.equal(state.picture, held, `${block.id} ${state.slug}`)
    }
  }
})

test('every state picture is a small webp file', () => {
  const root = join(PUBLIC, 'thumbnails/states')
  if (!existsSync(root)) return
  for (const file of readdirSync(root, { recursive: true }).map(String)) {
    if (!file.endsWith('.webp')) continue
    const bytes = readFileSync(join(root, file))
    assert.ok(bytes.length <= MAX_BYTES, `${file} is ${bytes.length} bytes`)
    assert.deepEqual(webpSize(join(root, file)), {
      width: BLOCK_STATE_PICTURE.width,
      height: BLOCK_STATE_PICTURE.height
    })
  }
})
