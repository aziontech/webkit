import assert from 'node:assert/strict'
import { readdirSync, readFileSync } from 'node:fs'
import { test } from 'node:test'

const VISUAL = new URL('../../../../apps/visual/', import.meta.url)

const unnamed = (readme, specs) => specs.filter((spec) => !readme.includes(`\`tests/${spec}\``))

test('the visual suite README names every spec', () => {
  const readme = readFileSync(new URL('README.md', VISUAL), 'utf8')
  const specs = readdirSync(new URL('tests/', VISUAL)).filter((name) => name.endsWith('.spec.ts'))
  assert.ok(specs.length > 30)
  assert.deepEqual(unnamed(readme, specs), [])
  assert.deepEqual(unnamed(readme, [...specs, 'new-check.spec.ts']), ['new-check.spec.ts'])
})
