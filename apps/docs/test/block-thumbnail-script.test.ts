import assert from 'node:assert/strict'
import { test } from 'node:test'

import { PIXEL_TOLERANCE, samePixels, thumbnailArgs } from '../scripts/lib/block-thumbnails.mjs'

const ids = ['view/view-table', 'auth/auth-login', 'state/state-empty']

test('no argument keeps every block id', () => {
  assert.deepEqual(thumbnailArgs([], ids), { ids, force: false })
})

test('--only keeps the listed ids, in catalog order', () => {
  assert.deepEqual(thumbnailArgs(['--only', 'state/state-empty,view/view-table'], ids).ids, [
    'view/view-table',
    'state/state-empty'
  ])
  assert.deepEqual(thumbnailArgs(['--only=auth/auth-login'], ids).ids, ['auth/auth-login'])
  assert.deepEqual(thumbnailArgs(['--', '--only', 'auth/auth-login'], ids).ids, ['auth/auth-login'])
  assert.deepEqual(
    thumbnailArgs(['--only', 'auth/auth-login', '--only', 'view/view-table'], ids).ids,
    ['view/view-table', 'auth/auth-login']
  )
})

test('--force asks to write every file', () => {
  assert.equal(thumbnailArgs(['--force'], ids).force, true)
})

test('an unknown id, an empty --only or an unknown flag fails', () => {
  assert.throws(() => thumbnailArgs(['--only', 'view/view-tabel'], ids), /view\/view-tabel/)
  assert.throws(() => thumbnailArgs(['--only'], ids), /--only needs/)
  assert.throws(() => thumbnailArgs(['--all'], ids), /unknown argument/)
})

test('a re-encode within the tolerance counts as the same picture', () => {
  const before = [10, 20, 30, 255, 200, 200, 200, 255]
  const after = before.map((value) => Math.min(255, value + PIXEL_TOLERANCE))
  assert.equal(samePixels(before, after), true)
  assert.equal(samePixels(before, before.slice()), true)
})

test('a changed pixel or a changed size is a new picture', () => {
  const before = [10, 20, 30, 255, 200, 200, 200, 255]
  const after = before.slice()
  after[4] = 0
  assert.equal(samePixels(before, after), false)
  assert.equal(samePixels(before, before.slice(0, 4)), false)
  assert.equal(samePixels(null, before), false)
})
