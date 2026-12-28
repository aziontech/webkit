import assert from 'node:assert/strict'
import { readdirSync, readFileSync } from 'node:fs'
import { dirname, join, relative, resolve } from 'node:path'
import test from 'node:test'
import { fileURLToPath } from 'node:url'

import { loadCatalogFrom } from '../../src/catalog/catalog.js'
import { listCategories } from '../../src/catalog/queries.js'
import { resolveBlock } from '../../src/cli/blocks/resolve.js'
import { SUPPORTED_VERSIONS } from '../../src/cli/migrate.js'

const PKG = resolve(dirname(fileURLToPath(import.meta.url)), '../..')
const ROOT = resolve(PKG, '../..')
const catalog = loadCatalogFrom(join(PKG, 'catalog.json'))
const { version } = JSON.parse(readFileSync(join(PKG, 'package.json'), 'utf8'))

const markdown = (dir) =>
  readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const path = join(dir, entry.name)
    if (entry.isDirectory()) return markdown(path)
    return entry.name.endsWith('.md') ? [path] : []
  })

const docs = ['skills', 'rules', 'agents', 'fragments']
  .flatMap((dir) => markdown(join(ROOT, dir)))
  .map((path) => ({ file: relative(ROOT, path), text: readFileSync(path, 'utf8') }))

const problemsIn = (find) =>
  docs.flatMap(({ file, text }) => find(text).map((problem) => `${file}: ${problem}`))

const categories = new Set(listCategories(catalog).categories)

function unknownCategories(text) {
  return [...text.matchAll(/`list_components`\s+(?:with|in)\s+category\s+`([\w-]+)`/g)]
    .map((m) => m[1])
    .filter((name) => !categories.has(name))
}

function migrateWithoutVersion(text) {
  return [...text.matchAll(/npx @aziontech\/ui migrate\b(?: (v?\d+))?/g)]
    .filter((m) => !SUPPORTED_VERSIONS.includes(Number((m[1] || '').replace('v', '') || NaN)))
    .map((m) => m[0])
}

function unresolvedBlocks(text) {
  return [
    ...text.matchAll(/npx @aziontech\/ui add ([a-z][\w-]*\/[\w#-]+)(?: --variant ([\w-]+))?/g)
  ]
    .filter((m) => !resolveBlock({ root: PKG, version }, catalog, m[1], { variant: m[2] }).ok)
    .map((m) => m[0])
}

test('the category a doc gives list_components is one the catalog has', () => {
  assert.deepEqual(problemsIn(unknownCategories), [])
  assert.deepEqual(unknownCategories('`list_components` with category `sections`'), ['sections'])
  assert.deepEqual(unknownCategories('`list_components` with category\n  `section`'), [])
})

test('a migrate command in the docs names a supported version', () => {
  assert.deepEqual(problemsIn(migrateWithoutVersion), [])
  const guides = [
    'packages/ui/README.md',
    'packages/ui/MIGRATION_V6.md',
    'packages/ui/docs/toolkit/ESLINT_PLUGIN.md',
    'packages/theme/README.md',
    'packages/icons/README.md',
    'packages/icons/docs/ICONS.md'
  ].filter((file) => migrateWithoutVersion(readFileSync(join(ROOT, file), 'utf8')).length)
  assert.deepEqual(guides, [])
  assert.equal(migrateWithoutVersion('run `npx @aziontech/ui migrate`').length, 1)
  assert.equal(migrateWithoutVersion('run `npx @aziontech/ui migrate v6`').length, 0)
})

test('a block the docs add with the CLI resolves, variant included', () => {
  assert.deepEqual(problemsIn(unresolvedBlocks), [])
  const add = 'npx @aziontech/ui add create/create-hub'
  assert.equal(unresolvedBlocks(`${add}#repositories-loading`).length, 1)
  assert.equal(unresolvedBlocks(`${add} --variant NoSuchState`).length, 1)
  assert.equal(unresolvedBlocks(`${add} --variant RepositoriesLoading`).length, 0)
})

test('the imports rule lists every block group', () => {
  const rule = docs.find(({ file }) => file === 'rules/azion-ui-imports.md').text
  const section = rule.slice(rule.indexOf('\n## Blocks'), rule.indexOf('\n## Old, deprecated'))
  const groups = readdirSync(join(PKG, 'blocks'), { withFileTypes: true })
    .filter((entry) => entry.isDirectory())
    .map((entry) => entry.name)
  assert.deepEqual(
    groups.filter((group) => !section.includes(`\`${group}\``)),
    []
  )
})

test('every token a skill sample paints with is defined by the theme', () => {
  const theme = readFileSync(join(ROOT, 'packages/theme/dist/globals.css'), 'utf8')
  const undefinedTokens = problemsIn((text) => {
    const samples = [...text.matchAll(/^```vue[^\n]*\n([\s\S]*?)^```/gm)].map((m) => m[1])
    return samples.flatMap((code) =>
      [...code.matchAll(/(?:bg|text|border|ring|fill|stroke|rounded|p|m|gap)-\((--[\w-]+)\)/g)]
        .map((m) => m[1])
        .filter((token) => !theme.includes(`${token}:`) && !code.includes(`${token}:`))
    )
  })
  assert.deepEqual(undefinedTokens, [])
})
