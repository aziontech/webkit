import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import test from 'node:test'
import { fileURLToPath } from 'node:url'

import { isAmbient, splitChunks, testFiles } from '../../scripts/typecheck-tests.mjs'

const PKG = resolve(dirname(fileURLToPath(import.meta.url)), '../..')

test('the tests type-check reads every file tsconfig.test.json includes', () => {
  const files = testFiles()
  const config = JSON.parse(readFileSync(resolve(PKG, 'tsconfig.test.json'), 'utf8'))
  assert.ok(files.includes('vitest.config.ts'))
  assert.ok(files.includes('vitest.zones.config.ts'))
  assert.ok(files.includes('src/test/axe.ts'))
  assert.ok(files.some((file) => /^src\/components\/.+\.test\.ts$/.test(file)))
  assert.ok(!files.some((file) => file.includes('node_modules')))
  assert.ok(files.some((file) => /^test\/demos\/.+\.ts$/.test(file)))
  assert.equal(config.include.length, 6, 'a new include pattern needs a case here')
})

test('every chunk holds the files that declare modules, and the rest exactly once', () => {
  const files = testFiles()
  const ambient = files.filter((file) => isAmbient(file))
  assert.ok(ambient.includes('src/test/emulate-media.ts'))
  for (const count of [1, 2, 3, 7]) {
    const chunks = splitChunks(files, count, (file) => ambient.includes(file))
    assert.ok(chunks.length <= count)
    for (const chunk of chunks) assert.deepEqual(chunk.slice(0, ambient.length), ambient)
    const rest = chunks.flatMap((chunk) => chunk.slice(ambient.length))
    assert.deepEqual(
      rest,
      files.filter((file) => !ambient.includes(file))
    )
  }
})

test('the package script runs the chunked check', () => {
  const pkg = JSON.parse(readFileSync(resolve(PKG, 'package.json'), 'utf8'))
  assert.equal(pkg.scripts['typecheck:tests'], 'node scripts/typecheck-tests.mjs')
})
