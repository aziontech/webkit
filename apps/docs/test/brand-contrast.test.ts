import assert from 'node:assert/strict'
import { test } from 'node:test'

import { brandColors, brandCombinations } from '../../../packages/theme/src/brand/brand-palette.js'
import { contrastRatio, formatRatio } from '../src/lib/brand-contrast.ts'

test('the contrast ratio matches WCAG 2.1 for known pairs', () => {
  assert.equal(formatRatio(contrastRatio('#000000', '#FFFFFF')), '21.0:1')
  assert.equal(formatRatio(contrastRatio('#FFFFFF', '#FFFFFF')), '1.0:1')
  assert.equal(contrastRatio('#F3652B', '#0A0A0C'), contrastRatio('#0A0A0C', '#F3652B'))
})

test('every pairing shown on the color page meets its size target', () => {
  const hex = new Map(brandColors.map((color) => [color.id, color.hex]))
  for (const combination of brandCombinations)
    for (const pair of combination.text) {
      const ratio = contrastRatio(hex.get(combination.background) ?? '', hex.get(pair.color) ?? '')
      assert.ok(
        ratio >= (pair.size === 'body' ? 4.5 : 3),
        `${pair.color} on ${combination.background}`
      )
    }
})

test('the ratio is rounded down, so the page never shows a pass the pair does not have', () => {
  assert.equal(formatRatio(4.49), '4.4:1')
})
