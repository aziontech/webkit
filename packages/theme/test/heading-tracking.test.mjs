import { test } from 'node:test'
import assert from 'node:assert/strict'

import { tracking } from '../src/tokens/primitives/typography/tracking.js'
import { typography } from '../src/tokens/semantic/typography.js'

const DISPLAY = /^text-(heading|amount|big-number)-/
const REM_PX = 16

const desktopStep = (value) => (typeof value === 'object' ? value.md : value)

const phoneStep = (value) => (typeof value === 'object' ? value._ : value)

const displayRoles = Object.entries(typography).filter(([name]) => DISPLAY.test(name))

const largestSize = (fontSize) => {
  const steps = typeof fontSize === 'object' ? Object.values(fontSize) : [fontSize]
  return Math.max(...steps.map((step) => parseFloat(step)))
}

test('heading tracking scales with the font size: em or a unitless zero, never rem or px', () => {
  for (const [name, role] of displayRoles) {
    const steps =
      typeof role.letterSpacing === 'object'
        ? Object.values(role.letterSpacing)
        : [role.letterSpacing]
    for (const spacing of steps) {
      if (spacing === undefined || spacing === '0') continue
      assert.match(spacing, /^-?\d*\.?\d+em$/, `${name} letter-spacing ${spacing} must be in em`)
    }
  }
})

test('the two display headings keep their desktop tracking of -0.16rem', () => {
  for (const name of ['text-heading-3xl', 'text-heading-2xl']) {
    const role = typography[name]
    const px = parseFloat(desktopStep(role.letterSpacing)) * largestSize(role.fontSize) * REM_PX
    assert.ok(
      Math.abs(px - -0.16 * REM_PX) < 0.05,
      `${name} desktop tracking is ${px}px, expected -2.56px`
    )
  }
})

test('the two display headings track at -0.02em on phones and -0.03em from sm, looser than desktop', () => {
  for (const name of ['text-heading-3xl', 'text-heading-2xl']) {
    const { letterSpacing } = typography[name]
    assert.equal(letterSpacing._, tracking['display-phone'], `${name} phone tracking`)
    assert.equal(letterSpacing.sm, tracking['display-sm'], `${name} sm tracking`)
    assert.equal(tracking['display-phone'], '-0.02em')
    assert.equal(tracking['display-sm'], '-0.03em')
    const steps = [letterSpacing._, letterSpacing.sm, letterSpacing.md].map(parseFloat)
    assert.ok(
      steps[0] > steps[1] && steps[1] > steps[2],
      `${name} tracking tightens as the size grows: ${steps}`
    )
  }
})

test('the two display headings open their word spaces on phones only', () => {
  for (const name of ['text-heading-3xl', 'text-heading-2xl']) {
    const { wordSpacing } = typography[name]
    assert.ok(parseFloat(phoneStep(wordSpacing)) >= 0.06, `${name} phone word spacing`)
    assert.equal(desktopStep(wordSpacing), '0', `${name} desktop word spacing`)
  }
})
