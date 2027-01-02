import assert from 'node:assert/strict'
import { test } from 'node:test'

import {
  hostFactor,
  readBudgets,
  sizeProblem,
  timeProblem
} from '../../../../scripts/lib/build-budgets.mjs'

const budgets = readBudgets()
test('every limit is at most the headroom over what was measured, and the headroom is at most 20%', () => {
  assert.ok(budgets.headroom <= 1.2, 'the headroom is at most 1.2')
  for (const group of ['times', 'sizes'])
    for (const [key, { goal, limit }] of Object.entries(budgets[group])) {
      assert.ok(goal > 0, `${group}.${key} has a measured goal`)
      assert.ok(
        limit <= Math.ceil(goal * budgets.headroom * 100) / 100,
        `${group}.${key}: ${limit} is more than ${budgets.headroom} x ${goal}`
      )
    }
})

test('the host factor never tightens a limit and never relaxes it past the cap', () => {
  const { hostMs, maxFactor } = budgets.calibration
  assert.equal(hostFactor({ measured: hostMs / 4 }), 1)
  assert.equal(hostFactor({ measured: hostMs * 2 }), 2)
  assert.equal(hostFactor({ measured: hostMs * 100 }), maxFactor)
})

test('a time or size over its limit is reported with the way out', () => {
  const [key, { limit }] = Object.entries(budgets.times)[0]
  assert.equal(timeProblem(key, limit), null)
  assert.match(timeProblem(key, limit + 1), /over its .* limit/)
  assert.equal(timeProblem(key, limit + 1, { factor: 2 }), null)
  const [size, entry] = Object.entries(budgets.sizes)[0]
  assert.equal(sizeProblem(size, entry.limit), null)
  assert.match(sizeProblem(size, entry.limit + 1), /Budget-raise/)
})
