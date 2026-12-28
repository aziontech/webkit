import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readdirSync, readFileSync } from 'node:fs'

import { buildDesignTokens } from '../scripts/lib/design-tokens.mjs'
import { compilePrimitivesVars } from '../scripts/lib/primitives.mjs'
import { buildTokenExport } from '../src/tokens/token-export.js'

const DIST = new URL('../dist/tokens/', import.meta.url)
const read = (name) => JSON.parse(readFileSync(new URL(name, DIST), 'utf8'))
const resolver = read('azion.resolver.json')
const exported = buildTokenExport().tokens

const NOT_A_SINGLE_VALUE = ['text-big-number-unit', 'text-link']
const NOT_IN_THE_FORMAT = ['--aspect-video', '--tracking-tighter']
const REFERENCE = /^\{([^{}]+)\}$/

const isNumber = (value) => typeof value === 'number' && Number.isFinite(value)
const between = (value, low, high) => isNumber(value) && value >= low && value <= high
const hasExactly = (value, keys) =>
  assert.deepEqual(Object.keys(value).sort(), [...keys].sort(), JSON.stringify(value))

const CHECKS = {
  color: (value) => {
    assert.equal(value.colorSpace, 'srgb')
    assert.equal(value.components.length, 3)
    assert.ok(value.components.every((component) => between(component, 0, 1)))
    assert.ok(value.alpha === undefined || between(value.alpha, 0, 1))
    assert.match(value.hex, /^#[0-9a-f]{6}$/)
  },
  dimension: (value) => {
    hasExactly(value, ['value', 'unit'])
    assert.ok(isNumber(value.value))
    assert.ok(['px', 'rem'].includes(value.unit))
  },
  duration: (value) => {
    hasExactly(value, ['value', 'unit'])
    assert.ok(isNumber(value.value))
    assert.ok(['ms', 's'].includes(value.unit))
  },
  number: (value) => assert.ok(isNumber(value)),
  fontWeight: (value) => assert.ok(between(value, 1, 1000)),
  fontFamily: (value) => {
    assert.ok([value].flat().every((name) => typeof name === 'string' && name.length > 0))
  },
  cubicBezier: (value) => {
    assert.equal(value.length, 4)
    assert.ok(value.every(isNumber))
    assert.ok(between(value[0], 0, 1) && between(value[2], 0, 1))
  },
  shadow: (value) => {
    for (const { inset = false, color, ...lengths } of [value].flat()) {
      assert.equal(typeof inset, 'boolean')
      CHECKS.color(color)
      hasExactly(lengths, ['offsetX', 'offsetY', 'blur', 'spread'])
      Object.values(lengths).forEach(CHECKS.dimension)
    }
  },
  typography: (value) => {
    hasExactly(value, ['fontFamily', 'fontSize', 'fontWeight', 'letterSpacing', 'lineHeight'])
    CHECKS.fontFamily(value.fontFamily)
    CHECKS.dimension(value.fontSize)
    CHECKS.fontWeight(value.fontWeight)
    CHECKS.dimension(value.letterSpacing)
    CHECKS.number(value.lineHeight)
  }
}

const merge = (target, source) => {
  for (const [key, value] of Object.entries(source)) {
    const nested =
      value && typeof value === 'object' && !Array.isArray(value) && !('$value' in value)
    target[key] = nested && !key.startsWith('$') ? merge(target[key] ?? {}, value) : value
  }
  return target
}

const flatten = (group, path = [], type = undefined, out = new Map()) => {
  const ownType = group.$type ?? type
  for (const [name, node] of Object.entries(group)) {
    if (name.startsWith('$')) continue
    assert.doesNotMatch(name, /[{}.]/, `${name} holds a character the format reserves`)
    assert.equal(typeof node, 'object', `${[...path, name].join('.')} is not a group or a token`)
    if ('$value' in node) {
      out.set([...path, name].join('.'), { ...node, $type: node.$type ?? ownType })
    } else flatten(node, [...path, name], ownType, out)
  }
  return out
}

const sourcesFor = (input) =>
  resolver.resolutionOrder.flatMap(({ $ref }) => {
    const [kind, name] = $ref.slice(2).split('/')
    if (kind === 'sets') return resolver.sets[name].sources
    const modifier = resolver.modifiers[name]
    return modifier.contexts[input[name] ?? modifier.default]
  })

const tokensFor = (input = {}) =>
  flatten(
    sourcesFor(input)
      .map((source) => (source.$ref ? read(source.$ref) : structuredClone(source)))
      .reduce(merge, {})
  )

const follow = (tokens, value, type, seen = []) => {
  const target = typeof value === 'string' ? REFERENCE.exec(value)?.[1] : undefined
  if (!target) return value
  assert.ok(!seen.includes(target), `circular reference: ${[...seen, target].join(' → ')}`)
  assert.ok(tokens.has(target), `{${target}} names no token`)
  assert.equal(tokens.get(target).$type, type, `{${target}} is not a ${type}`)
  return follow(tokens, tokens.get(target).$value, type, [...seen, target])
}

const resolved = (tokens, token) => {
  if (token.$type !== 'typography') return follow(tokens, token.$value, token.$type)
  return { ...token.$value, fontFamily: follow(tokens, token.$value.fontFamily, 'fontFamily') }
}

const inputs = Object.keys(resolver.modifiers.theme.contexts).flatMap((theme) =>
  Object.keys(resolver.modifiers.viewport.contexts).flatMap((viewport) =>
    Object.keys(resolver.modifiers.pointer.contexts).map((pointer) => ({
      theme,
      viewport,
      pointer
    }))
  )
)

const leaves = (tokens) =>
  new Map([...tokens].map(([path, token]) => [path.split('.').pop(), token]))

test('dist/tokens holds what the token source builds', () => {
  const built = buildDesignTokens()
  assert.deepEqual(readdirSync(DIST).sort(), Object.keys(built).sort())
  for (const [name, tokens] of Object.entries(built)) {
    assert.deepEqual(read(name), tokens, `${name} is stale: run pnpm build:tokens`)
  }
})

test('every token of every theme, width and pointer is valid Design Tokens 2025.10', () => {
  assert.equal(inputs.length, 24)
  for (const input of inputs) {
    const tokens = tokensFor(input)
    for (const [path, token] of tokens) {
      assert.ok(CHECKS[token.$type], `${path} has no known $type: ${token.$type}`)
      CHECKS[token.$type](resolved(tokens, token))
    }
  }
})

test('the resolver follows the 2025.10 resolver rules', () => {
  assert.equal(resolver.version, '2025.10')
  for (const [name, modifier] of Object.entries(resolver.modifiers)) {
    assert.ok(Object.keys(modifier.contexts).length >= 2, `${name} needs two contexts`)
    assert.ok(modifier.default in modifier.contexts, `${name} has no such default`)
  }
  assert.deepEqual(
    resolver.resolutionOrder.map(({ $ref }) => $ref),
    ['#/sets/base', '#/modifiers/theme', '#/modifiers/viewport', '#/modifiers/pointer']
  )
})

test('light and dark name the same tokens and carry the colors the theme compiles', () => {
  const themes = { light: tokensFor({ theme: 'light' }), dark: tokensFor({ theme: 'dark' }) }
  assert.deepEqual([...themes.light.keys()], [...themes.dark.keys()])
  for (const [theme, tokens] of Object.entries(themes)) {
    const byName = leaves(tokens)
    for (const color of exported.filter(({ type }) => type === 'color')) {
      const token = byName.get(color.name.slice(2))
      const { hex, alpha = 1 } = resolved(tokens, token)
      const expected = color[theme].toLowerCase()
      const expectedAlpha = expected.length > 7 ? parseInt(expected.slice(7), 16) / 255 : 1
      assert.equal(hex, expected.slice(0, 7), `${color.name} ${theme}`)
      assert.ok(Math.abs(alpha - expectedAlpha) < 0.0001, `${color.name} ${theme} alpha`)
      assert.equal(token.$description, color.purpose)
    }
  }
})

test('the files hold every theme token the format can express', () => {
  const tokens = tokensFor()
  const names = new Set(leaves(tokens).keys())
  const missing = exported
    .filter(({ type }) => type !== 'utility')
    .filter(({ type, name }) =>
      type === 'typography' ? !tokens.has(`typography.${name}`) : !names.has(name.slice(2))
    )
    .map(({ name }) => name)
  assert.deepEqual(missing.sort(), NOT_A_SINGLE_VALUE)
  const primitives = Object.keys(compilePrimitivesVars())
    .filter((name) => !name.startsWith('--animate-') && !names.has(name.slice(2)))
    .sort()
  assert.deepEqual(primitives, NOT_IN_THE_FORMAT)
})

test('a width changes the responsive tokens and a coarse pointer the heights', () => {
  const at = (input, name) => {
    const tokens = tokensFor(input)
    return resolved(tokens, leaves(tokens).get(name))
  }
  assert.deepEqual(at({}, 'spacing-2xl'), { value: 2, unit: 'rem' })
  assert.deepEqual(at({ viewport: 'md' }, 'spacing-2xl'), { value: 4, unit: 'rem' })
  assert.deepEqual(at({ viewport: '2xl' }, 'spacing-2xl'), { value: 6, unit: 'rem' })
  assert.deepEqual(at({ viewport: 'md' }, 'text-heading-3xl').fontSize, { value: 3.5, unit: 'rem' })
  assert.deepEqual(at({ viewport: 'md' }, 'text-heading-3xl').letterSpacing, {
    value: -0.07,
    unit: 'rem'
  })
  assert.deepEqual(at({}, 'height-row-sm'), { value: 1.5, unit: 'rem' })
  assert.deepEqual(at({ pointer: 'coarse' }, 'height-row-sm'), { value: 2.75, unit: 'rem' })
})
