import assert from 'node:assert/strict'
import { test } from 'node:test'

import { sectionInView } from '../src/lib/outline.ts'

const at = (id: string, top: number) => ({ id, top, bottom: top + 30 })

test('scrolling up into a long section marks that section, not the one below it', () => {
  assert.equal(sectionInView([at('a', -900), at('b', 260), at('c', 1400)], 240, 'b'), 'a')
})

test('scrolling down past a heading keeps its section', () => {
  assert.equal(sectionInView([at('a', -900), at('b', -40), at('c', 900)], 240, 'b'), 'b')
})

test('a heading still in the band keeps the current choice, unless that one left below', () => {
  const headings = [at('a', 20), at('b', 120), at('c', 260)]
  assert.equal(sectionInView(headings, 240, 'a'), 'a')
  assert.equal(sectionInView(headings, 240, 'c'), 'b')
})

test('above the first heading nothing changes', () => {
  assert.equal(sectionInView([at('a', 400)], 240, ''), '')
  assert.equal(sectionInView([at('a', 400)], 240, 'a'), 'a')
})
