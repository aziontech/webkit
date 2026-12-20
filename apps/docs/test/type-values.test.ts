import assert from 'node:assert/strict'
import { test } from 'node:test'

import {
  isAtom,
  isPlainHeader,
  typeMembers,
  unionCell,
  unionValues
} from '../src/lib/type-values.ts'

test('only a union of quoted values reads as a list of values', () => {
  assert.deepEqual(unionValues("'small' | 'medium' | 'large'"), ['small', 'medium', 'large'])
  for (const type of ["'small'", 'string', "string | 'auto'", "'a' | null", 'Record<string, Ui>'])
    assert.deepEqual(unionValues(type), [], type)
})

test('a Markdown cell counts as a union only when the code is all it holds', () => {
  assert.deepEqual(unionCell('<code>&#39;day&#39; | &#39;week&#39;</code>'), ['day', 'week'])
  assert.deepEqual(unionCell("<code>'day' | 'week'</code>"), ['day', 'week'])
  assert.deepEqual(unionCell("<code>'day' | 'week'</code>, default <code>'day'</code>"), [])
  assert.deepEqual(unionCell('<code>string | null</code>'), [])
})

test('the separators stay with the member before them', () => {
  assert.deepEqual(typeMembers('string | null'), ['string |', 'null'])
})

test('the phone layout drops a column name only when the value reads without it', () => {
  for (const header of ['Type', 'Payload', 'Description', 'What it does', 'What goes in it'])
    assert.equal(isPlainHeader(header), true, header)
  for (const header of [
    'When',
    'Instead of',
    'API v6 (per the review)',
    'A palette never sets',
    ''
  ])
    assert.equal(isPlainHeader(header), false, header)
})

test("an event's When is its description, so it draws no label", () => {
  assert.equal(isPlainHeader('When', 'Event'), true)
  assert.equal(isPlainHeader('When', 'Variant'), false)
})

test('a long type may break instead of running over the next column', () => {
  assert.equal(isAtom("'secondary' |"), true)
  assert.equal(isAtom('Record<string, SchemaFormUi>'), false)
})
