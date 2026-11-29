import assert from 'node:assert/strict'
import test from 'node:test'

import { scanFile } from '../../src/eslint-plugin/lib/authoring-checks.js'

const FILE = 'packages/ui/src/composables/use-example/use-example.ts'
const hits = (content, rel = FILE) =>
  scanFile(rel, content).filter((id) => id === 'scroll-listener-options').length

test('scroll-listener-options fires on a scroll, wheel or touch listener with no options', () => {
  for (const content of [
    "el.addEventListener('scroll', onScroll)",
    "globalThis.addEventListener('wheel', () => update(a, b))",
    "document.addEventListener('touchmove', onMove)",
    "useEventListener(win, 'scroll', onScroll)",
    "useEventListener('touchstart', onStart)"
  ])
    assert.equal(hits(content), 1, content)
})

test('scroll-listener-options stays silent with options, on other events and outside src', () => {
  for (const content of [
    "el.addEventListener('scroll', onScroll, { passive: true })",
    "el.addEventListener('scroll', onScroll, OPTIONS)",
    "doc.addEventListener('touchmove', onMove, { passive: false })",
    "useEventListener(win, 'scroll', update, { passive: true, capture: true })",
    "useEventListener('wheel', onWheel, OPTIONS)",
    "el.addEventListener('click', onClick)",
    "el.removeEventListener('scroll', onScroll)"
  ])
    assert.equal(hits(content), 0, content)
  assert.equal(hits("el.addEventListener('scroll', f)", 'apps/docs/src/main.ts'), 0)
  assert.equal(hits("el.addEventListener('scroll', f)", 'packages/ui/src/x/x.test.ts'), 0)
})
