import { test } from 'node:test'
import assert from 'node:assert/strict'
import { mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join, relative } from 'node:path'
import { fileURLToPath } from 'node:url'

import { copyCatalog, withCopy } from './lib/block-copy.mjs'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '../..')
const BUTTONS = /<(Button|IconButton)\b[^>]*?\/?>/gs
const NEW_TAB = /target="_blank"|'_blank'/
const NAMED = /aria-label[^>]*opens in a new tab/s

function vueFiles(dir) {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const path = join(dir, entry.name)
    if (entry.isDirectory()) return vueFiles(path)
    return entry.name.endsWith('.vue') ? [path] : []
  })
}

function unnamedNewTabButtons(dir, base = dir) {
  const unnamed = []
  for (const file of vueFiles(dir)) {
    const source = readFileSync(file, 'utf8')
    const catalog = copyCatalog(file)
    for (const match of source.matchAll(BUTTONS)) {
      const element = match[0]
      if (!NEW_TAB.test(element)) continue
      if (NAMED.test(withCopy(element, catalog))) continue
      const line = source.slice(0, match.index).split('\n').length
      unnamed.push(`${relative(base, file)}:${line}`)
    }
  }
  return unnamed
}

test('a block Button that opens a new tab says so in its accessible name', () => {
  const unnamed = unnamedNewTabButtons(join(ROOT, 'blocks'), ROOT)
  assert.deepEqual(unnamed, [], 'add "(opens in a new tab)" to the aria-label of each Button')
})

function fixtureBlock(copy) {
  const dir = mkdtempSync(join(tmpdir(), 'new-tab-names-'))
  mkdirSync(join(dir, 'parts'))
  writeFileSync(join(dir, 'block.json'), '{}')
  writeFileSync(join(dir, 'docs-copy.ts'), `export const DOCS_COPY = ${copy}\n`)
  writeFileSync(
    join(dir, 'parts/docs-link.vue'),
    [
      '<script setup lang="ts">',
      "  import { DOCS_COPY } from '../docs-copy'",
      '  const copy = DOCS_COPY',
      '</script>',
      '<template>',
      '  <Button',
      '    :aria-label="copy.docsAriaLabel"',
      '    href="https://example.com/docs"',
      '    target="_blank"',
      '  />',
      '</template>',
      ''
    ].join('\n')
  )
  return dir
}

test('the new-tab name is read from the block copy catalog, and a wrong or missing one is caught', () => {
  const cases = [
    ["{ docsAriaLabel: 'Documentation (opens in a new tab)' }", []],
    ["{ docsAriaLabel: 'Documentation' }", ['parts/docs-link.vue:6']],
    ["{ docs: 'Documentation (opens in a new tab)' }", ['parts/docs-link.vue:6']]
  ]
  for (const [copy, expected] of cases) {
    const dir = fixtureBlock(copy)
    try {
      assert.deepEqual(unnamedNewTabButtons(dir), expected, copy)
    } finally {
      rmSync(dir, { recursive: true, force: true })
    }
  }
})
