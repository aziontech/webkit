import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'

const source = readFileSync(new URL('../scripts/build-tokens.mjs', import.meta.url), 'utf8')
const rule = source.slice(source.lastIndexOf('prefers-reduced-motion'))

test('reduced motion gives no transition time to an element that declares no transition', () => {
  const everything = rule.slice(rule.indexOf('*::after {'), rule.indexOf("'  }',"))
  assert.match(everything, /transition-duration: 0s !important/)
})

test('an element with a transition still ends it, so its transitionend fires', () => {
  const moving = rule.slice(rule.indexOf("[class*='transition']"))
  assert.match(moving, /transition-duration: 0\.01ms !important/)
})
