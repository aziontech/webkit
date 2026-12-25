import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { test } from 'node:test'

import { guidelineApi, readBlockApi } from '../plugins/block-api.ts'
import { buildBlock } from '../plugins/block-doc.ts'
import { AZION_UI, packageContent, readBlocks } from '../plugins/paths.ts'

const BLOCKS = packageContent(AZION_UI, 'blocks')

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
