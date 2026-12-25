import { test } from 'node:test'
import assert from 'node:assert/strict'

import { typography } from '../src/tokens/semantic/typography.js'

const DISPLAY = /^text-(heading|amount|big-number)-/
const REM_PX = 16

const desktopStep = (value) => (typeof value === 'object' ? value.md : value)

const phoneStep = (value) => (typeof value === 'object' ? value._ : value)

const displayRoles = Object.entries(typography).filter(([name]) => DISPLAY.test(name))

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

const BREAKPOINTS = ['_', 'sm', 'md']

const stepAt = (value, breakpoint) => {
  if (typeof value !== 'object') return value
  const reached = BREAKPOINTS.slice(0, BREAKPOINTS.indexOf(breakpoint) + 1)
  return reached.reduce((current, key) => value[key] ?? current, undefined)
}

const DISPLAY_TRACKING_BY_PX = { 48: -0.015, 56: -0.02 }

test('the two display headings track by size: 0 up to 36px, -0.015em at 48px, -0.02em at 56px', () => {
  for (const name of ['text-heading-3xl', 'text-heading-2xl']) {
    const role = typography[name]
    for (const breakpoint of BREAKPOINTS) {
      const px = parseFloat(stepAt(role.fontSize, breakpoint)) * REM_PX
      const spacing = parseFloat(stepAt(role.letterSpacing, breakpoint))
      assert.equal(
        spacing,
        DISPLAY_TRACKING_BY_PX[px] ?? 0,
        `${name} at ${breakpoint} (${px}px) tracks at ${spacing}em`
      )
    }
  }
})

test('the two display headings never track tighter than -0.035em on phones, so word spaces stay readable', () => {
  for (const name of ['text-heading-3xl', 'text-heading-2xl']) {
    const spacing = parseFloat(phoneStep(typography[name].letterSpacing))
    assert.ok(
      spacing >= -0.035,
      `${name} phone tracking is ${spacing}em, expected -0.035em or looser`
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
