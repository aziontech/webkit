import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readdirSync, readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

import { DIRECTIONAL_ICONS, isDirectionalIcon } from '../../src/utils/directional-icons.ts'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '../..')
const GLYPHS = join(ROOT, '../icons/src/svg-raw/az')

const SUSPECT =
  /-(?:left|right)(?:-|$)|^az-(?:forward|redo|undo|reply|reply-all|send|log-in|log-out)$/

const KEPT = {
  'az-align-left': 'names a text alignment, not a direction of travel',
  'az-align-right': 'names a text alignment, not a direction of travel',
  'az-arrow-right-left': 'symmetric: points both ways'
}

const glyphs = () =>
  readdirSync(GLYPHS)
    .filter((name) => name.endsWith('.svg'))
    .map((name) => name.slice(0, -4))

test('every directional glyph in the icon font mirrors in right-to-left, or is kept on purpose', () => {
  const missing = glyphs().filter(
    (name) => SUSPECT.test(name) && !DIRECTIONAL_ICONS.has(name) && !(name in KEPT)
  )
  assert.deepEqual(
    missing,
    [],
    `Add these to DIRECTIONAL_ICONS, DIRECTIONAL_TOKEN and the mirror rule in src/styles.css, or to KEPT with a reason:\n${missing.join('\n')}`
  )
})

test('every DIRECTIONAL_ICONS entry is a real glyph, matched by isDirectionalIcon and mirrored by the stylesheet', () => {
  const names = new Set(glyphs())
  const styles = readFileSync(join(ROOT, 'src/styles.css'), 'utf8')
  for (const icon of DIRECTIONAL_ICONS) {
    assert.ok(names.has(icon), `${icon} has no SVG in packages/icons`)
    assert.ok(isDirectionalIcon(`az ${icon}`), `${icon} is not matched by DIRECTIONAL_TOKEN`)
    assert.ok(
      styles.includes(`.${icon},`) || styles.includes(`.${icon}\n`),
      `${icon} is not mirrored in styles.css`
    )
  }
  for (const icon of Object.keys(KEPT))
    assert.ok(!DIRECTIONAL_ICONS.has(icon), `${icon} is both kept and mirrored`)
})

test('the coverage check fires on an unlisted directional name and stays silent on a vertical one', () => {
  assert.ok(SUSPECT.test('az-corner-down-left'))
  assert.ok(SUSPECT.test('az-redo'))
  assert.ok(!SUSPECT.test('az-arrow-up'))
  assert.ok(!SUSPECT.test('az-chevron-down'))
  assert.ok(!SUSPECT.test('az-skip-forward'))
})
