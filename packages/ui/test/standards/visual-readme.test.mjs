import assert from 'node:assert/strict'
import { readdirSync, readFileSync } from 'node:fs'
import { test } from 'node:test'

const VISUAL = new URL('../../../../apps/visual/', import.meta.url)

const unnamed = (list, specs) => specs.filter((spec) => !list.includes(`\`tests/${spec}\``))

test('apps/visual/SPECS.md names every spec', () => {
  const list = readFileSync(new URL('SPECS.md', VISUAL), 'utf8')
  const specs = readdirSync(new URL('tests/', VISUAL)).filter((name) => name.endsWith('.spec.ts'))
  assert.ok(specs.length > 30)
  assert.deepEqual(unnamed(list, specs), [])
  assert.deepEqual(unnamed(list, [...specs, 'new-check.spec.ts']), ['new-check.spec.ts'])
})
