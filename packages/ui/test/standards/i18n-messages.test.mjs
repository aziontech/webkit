import assert from 'node:assert/strict'
import { readdirSync, readFileSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import test from 'node:test'
import { fileURLToPath } from 'node:url'

import {
  catalogNames,
  LOCALES,
  MESSAGES_DIR,
  readCatalog,
  renderModules,
  SOURCE_LOCALE
} from '../../scripts/build-messages.mjs'

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '../../../..')

const placeholders = (text) => [...text.matchAll(/\{(\w+)\}/g)].map((m) => m[1]).sort()

test('the message folders are exactly en, pt-BR and es, each with the files of en', () => {
  assert.deepEqual(readdirSync(MESSAGES_DIR).sort(), [...LOCALES].sort())
  const files = readdirSync(join(MESSAGES_DIR, SOURCE_LOCALE)).sort()
  assert.ok(files.length > 0)
  for (const locale of LOCALES)
    assert.deepEqual(readdirSync(join(MESSAGES_DIR, locale)).sort(), files)
})

test('every locale has the keys of en, non-empty, with the placeholders of the English source', () => {
  for (const catalog of catalogNames()) {
    const english = readCatalog(catalog, SOURCE_LOCALE)
    for (const locale of LOCALES) {
      const messages = readCatalog(catalog, locale)
      assert.deepEqual(
        Object.keys(messages).sort(),
        Object.keys(english).sort(),
        `${locale}/${catalog}`
      )
      for (const [id, source] of Object.entries(english)) {
        const text = messages[id]
        assert.equal(typeof text, 'string', `${locale}/${catalog} ${id}`)
        assert.ok(text.trim().length > 0, `${locale}/${catalog} ${id} is empty`)
        assert.deepEqual(placeholders(text), placeholders(source), `${locale}/${catalog} ${id}`)
      }
    }
  }
})

test('messages use only the ICU MessageFormat 1 subset the runtime fills: plain text and {name}', () => {
  for (const catalog of catalogNames()) {
    for (const locale of LOCALES) {
      for (const [id, text] of Object.entries(readCatalog(catalog, locale))) {
        const rest = text.replace(/\{\w+\}/g, '')
        assert.ok(!/[{}]/.test(rest), `${locale}/${catalog} ${id}: only {name} arguments`)
        assert.ok(!/'[{}]/.test(text), `${locale}/${catalog} ${id}: no ICU quoting`)
        assert.match(id, /^[a-z][A-Za-z]*\.[a-z][A-Za-z0-9]*$/, `${catalog} ${id}: <group>.<key>`)
      }
    }
  }
})

test('the catalog modules in src/locales are generated from messages/*.json', async () => {
  for (const { path, content } of await renderModules()) {
    assert.equal(
      readFileSync(path, 'utf8'),
      content,
      `${path} is stale: run pnpm --filter @aziontech/ui build:messages`
    )
  }
})

test('crowdin.yml syncs the English sources and writes every other locale beside them', () => {
  const config = readFileSync(join(ROOT, 'crowdin.yml'), 'utf8')
  assert.match(config, /source: \/packages\/ui\/messages\/en\/\*\.json/)
  assert.match(config, /translation: \/packages\/ui\/messages\/%locale%\/%original_file_name%/)
  assert.match(config, /es-ES: es/)
  assert.match(config, /api_token_env: CROWDIN_PERSONAL_TOKEN/)
  assert.doesNotMatch(config, /api_token:\s/)
})
