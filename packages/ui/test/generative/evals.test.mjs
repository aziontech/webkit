import assert from 'node:assert/strict'
import { readdirSync, readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import test from 'node:test'
import { fileURLToPath } from 'node:url'

import { validateGenerativeTree } from '../../src/utils/lib/generative-validate.js'

const HERE = dirname(fileURLToPath(import.meta.url))
const EVALS = join(HERE, 'evals')
const catalog = JSON.parse(readFileSync(join(HERE, '../../catalog/generative.json'), 'utf8'))

const evalCases = readdirSync(EVALS)
  .filter((file) => file.endsWith('.json'))
  .sort()
  .map((file) => ({ file, ...JSON.parse(readFileSync(join(EVALS, file), 'utf8')) }))

test('the eval set covers valid and invalid answers', () => {
  assert.ok(evalCases.length >= 20, `only ${evalCases.length} cases`)
  assert.ok(evalCases.filter((c) => c.expect === 'valid').length >= 10)
  assert.ok(evalCases.filter((c) => c.expect === 'invalid').length >= 8)
})

for (const evalCase of evalCases) {
  test(`eval ${evalCase.id}`, () => {
    assert.equal(evalCase.file, `${evalCase.id}.json`, 'the file is named after its id')
    assert.ok(typeof evalCase.prompt === 'string' && evalCase.prompt.length > 0, 'has a prompt')
    assert.ok(['valid', 'invalid'].includes(evalCase.expect), 'expect is valid or invalid')
    const issues = validateGenerativeTree(evalCase.tree, catalog, {
      partial: Boolean(evalCase.partial)
    })
    if (evalCase.expect === 'valid') {
      assert.deepEqual(issues, [])
      return
    }
    assert.ok(issues.length > 0, 'an invalid answer has issues')
    assert.ok(evalCase.issues?.length, 'an invalid case names the issues it expects')
    for (const expected of evalCase.issues) {
      assert.ok(
        issues.some(
          (issue) =>
            (expected.path === undefined || issue.path === expected.path) &&
            (expected.message === undefined || issue.message.includes(expected.message))
        ),
        `expected ${JSON.stringify(expected)} in ${JSON.stringify(issues)}`
      )
    }
  })
}
