import assert from 'node:assert/strict'
import test from 'node:test'

import { grownKeys } from '../../scripts/lib/baseline-growth.mjs'

test('a baseline key the base does not hold is growth, counted per occurrence', () => {
  assert.deepEqual(grownKeys(['a', 'b'], ['a', 'b', 'c']), [])
  assert.deepEqual(grownKeys(['a', 'a'], ['a']), ['a'])
  assert.deepEqual(grownKeys(['a', 'd'], ['a', 'b']), ['d'])
  assert.deepEqual(grownKeys([], []), [])
})
