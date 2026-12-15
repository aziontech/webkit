import assert from 'node:assert/strict'
import { existsSync, readFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { join } from 'node:path'
import { test } from 'node:test'

import { rewriteImports } from '../../src/cli/blocks/imports.js'
import { PKG_ROOT } from './lib/cli-project.mjs'

const REPO = join(PKG_ROOT, '../..')
const requireRoot = createRequire(join(REPO, 'package.json'))
const { Linter } = requireRoot('eslint')
const simpleImportSort = requireRoot('eslint-plugin-simple-import-sort')
const vueParser = requireRoot('vue-eslint-parser')
const typescriptParser = requireRoot('@typescript-eslint/parser')

const linter = new Linter({ configType: 'flat' })
const config = [
  {
    files: ['**/*.ts', '**/*.vue'],
    plugins: { 'simple-import-sort': simpleImportSort },
    languageOptions: {
      parser: vueParser,
      parserOptions: { parser: typescriptParser, sourceType: 'module', ecmaVersion: 'latest' }
    },
    rules: { 'simple-import-sort/imports': 'error' }
  }
]

const unsorted = (content, path) =>
  linter.verify(content, config, path).filter((m) => m.ruleId === 'simple-import-sort/imports')

test('rewriteImports keeps the local imports sorted as simple-import-sort orders them', () => {
  const manifest = JSON.parse(readFileSync(join(REPO, 'apps/demos/azion-ui.blocks.json'), 'utf8'))
  const rewritten = Object.values(manifest.blocks)
    .flatMap((block) => block.files)
    .filter((file) => file.imports && /\.(vue|ts)$/.test(file.path))
    .filter((file) => existsSync(join(PKG_ROOT, file.source)))
  assert.ok(rewritten.length > 50, 'the demos copy enough blocks to cover the rewrite')
  for (const file of rewritten) {
    const shipped = readFileSync(join(PKG_ROOT, file.source), 'utf8')
    const content = rewriteImports(shipped, file.imports)
    assert.deepEqual(unsorted(content, file.path), [], `${file.path} keeps sorted imports`)
  }
})

test('rewriteImports leaves a file whose imports it does not change as shipped', () => {
  const text = "import b from './b'\nimport a from './a'\n"
  assert.equal(rewriteImports(text, {}), text)
})

test('rewriteImports sorts a run of local imports by their new paths, multi-line ones included', () => {
  const text = [
    "import { computed } from 'vue'",
    '',
    "import { a } from './lib/zeta'",
    'import {',
    '  b,',
    '  c',
    "} from './sample'",
    "import Part from './parts/part.vue'",
    ''
  ].join('\n')
  const out = rewriteImports(text, {
    './lib/zeta': './page.zeta',
    './sample': './page.alpha',
    './parts/part.vue': './page-part.vue'
  })
  assert.equal(
    out,
    [
      "import { computed } from 'vue'",
      '',
      'import {',
      '  b,',
      '  c',
      "} from './page.alpha'",
      "import { a } from './page.zeta'",
      "import Part from './page-part.vue'",
      ''
    ].join('\n')
  )
  assert.deepEqual(unsorted(out, 'page.ts'), [])
})
