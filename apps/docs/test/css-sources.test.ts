import assert from 'node:assert/strict'
import { readdirSync, readFileSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { test } from 'node:test'
import { fileURLToPath } from 'node:url'

import { CONTENT_SOURCES, writeContentSources } from '../plugins/css-sources.ts'
import { AZION_UI } from '../plugins/paths.ts'

const SRC = resolve(dirname(fileURLToPath(import.meta.url)), '../src')

const styles = (file: string) => readFileSync(join(SRC, 'styles', file), 'utf8')

test('one sheet holds the utilities of the whole site, and only the startup file loads CSS', () => {
  const utilities = readdirSync(join(SRC, 'styles')).filter((file) =>
    /tailwindcss\/utilities/.test(styles(file))
  )
  assert.deepEqual(utilities, ['utilities.css'])
  const importers = readdirSync(SRC, { recursive: true, encoding: 'utf8' }).filter(
    (file) =>
      /\.(vue|ts)$/.test(file) &&
      /^import '[^']+\.css'/m.test(readFileSync(join(SRC, file), 'utf8'))
  )
  assert.deepEqual(importers, ['boot.ts'])
})

test('the sheet scans the blocks, the examples and the catalog', () => {
  writeContentSources()
  const sources = [...readFileSync(CONTENT_SOURCES, 'utf8').matchAll(/@source '([^']+)'/g)].map(
    (match) => resolve(dirname(CONTENT_SOURCES), match[1])
  )
  assert.deepEqual(sources, [
    join(AZION_UI, 'blocks'),
    join(AZION_UI, 'examples'),
    join(AZION_UI, 'catalog.json')
  ])
  assert.match(styles('utilities.css'), /@import '[./]+\.build\/css\/content\.css'/)
})
