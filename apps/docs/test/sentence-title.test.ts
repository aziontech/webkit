import assert from 'node:assert/strict'
import { readdirSync, readFileSync } from 'node:fs'
import test from 'node:test'

import { sentenceTitle as libraryTitle } from '../../../packages/ui/scripts/lib/sentence-title.mjs'
import { sentenceTitle } from '../src/lib/words.ts'

const examples = new URL('../../../packages/ui/examples/', import.meta.url)

test('the llms pages title every example with the words the docs site shows', () => {
  const names = readdirSync(examples).flatMap((dir) => {
    try {
      const manifest = JSON.parse(readFileSync(new URL(`${dir}/examples.json`, examples), 'utf8'))
      return manifest.examples.map((example: { name: string }) => example.name)
    } catch {
      return []
    }
  })
  assert.ok(names.length > 1000)
  for (const name of [...names, 'WithIcon', 'AiChat', 'DnsZone', 'with-url', 'Sizes'])
    assert.equal(libraryTitle(name), sentenceTitle(name), name)
  assert.equal(libraryTitle('WithIcon'), 'With icon')
})
