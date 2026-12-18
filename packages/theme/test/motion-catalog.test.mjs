import { test } from 'node:test'
import assert from 'node:assert/strict'

import { animate, useWhen } from '../src/tokens/primitives/animations/animate.js'
import { keyframes } from '../src/tokens/primitives/animations/keyframes.js'

const TAILWIND_KEYFRAMES = new Set(['spin', 'ping', 'pulse'])
const LAYOUT_ALLOWED = new Set(['progressIndeterminate', 'progressIndeterminateShort'])
const LAYOUT_PROPS =
  /(^|;|\s)(height|width|max-height|max-width|top|left|right|bottom|margin[a-z-]*|padding[a-z-]*)\s*:/
const PAIRS = [
  ['fade-in', 'fade-out'],
  ['content-enter', 'content-exit'],
  ['popup-scale-in', 'popup-scale-out'],
  ['slide-in-start', 'slide-out-start'],
  ['slide-in-end', 'slide-out-end'],
  ['texture-wave-a', 'texture-wave-b']
]

const keyframeOf = (value) => value.trim().split(/\s+/)[0]
const declarations = (frame) =>
  frame
    .split(';')
    .map((part) => part.trim())
    .filter(Boolean)
    .map((part) => {
      const at = part.indexOf(':')
      return [part.slice(0, at).trim(), part.slice(at + 1).trim()]
    })

test('every animation says when to use it, and nothing documents an animation that does not exist', () => {
  assert.deepEqual(Object.keys(useWhen).sort(), Object.keys(animate).sort())
  for (const [name, text] of Object.entries(useWhen)) {
    assert.ok(
      text.trim().length >= 40,
      `${name}: the when-to-use text is too short to guide anyone`
    )
  }
})

test('every animation runs a keyframe that exists', () => {
  for (const [name, value] of Object.entries(animate)) {
    const frame = keyframeOf(value)
    if (TAILWIND_KEYFRAMES.has(frame)) continue
    assert.ok(keyframes[frame], `${name}: keyframe "${frame}" is missing`)
  }
})

test('every keyframe changes something between its frames', () => {
  for (const [name, frames] of Object.entries(keyframes)) {
    const states = Object.values(frames).map((frame) => JSON.stringify(declarations(frame)))
    if (states.length === 1) {
      assert.ok(declarations(Object.values(frames)[0]).length, `${name}: its one frame is empty`)
      continue
    }
    assert.ok(new Set(states).size > 1, `${name}: every frame is the same, so nothing moves`)
  }
})

test('no keyframe animates to an auto size, and only progress bars move a layout property', () => {
  for (const [name, frames] of Object.entries(keyframes)) {
    for (const frame of Object.values(frames)) {
      assert.ok(!/:\s*auto\b/.test(frame), `${name}: a keyframe cannot interpolate to auto`)
      if (!LAYOUT_ALLOWED.has(name))
        assert.ok(!LAYOUT_PROPS.test(frame), `${name}: animates a layout property (${frame})`)
    }
  }
})

test('every entrance has its exit', () => {
  for (const pair of PAIRS) {
    for (const name of pair) assert.ok(animate[name], `${name} is missing from the pair ${pair}`)
  }
})
