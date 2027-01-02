import { curve, duration } from '../../src/tokens/primitives/animations/animate.js'
import { breakpoints } from '../../src/tokens/primitives/breakpoints.js'
import { shadow, shadowDark } from '../../src/tokens/primitives/effects/shadow.js'
import { heightOnTouch } from '../../src/tokens/semantic/height.js'
import { typographyOnTouch } from '../../src/tokens/semantic/typography.js'
import { buildTokenExport, colorReferences } from '../../src/tokens/token-export.js'
import { tokenPurpose } from '../../src/tokens/token-purpose.js'
import { compilePrimitivesVars } from './primitives.mjs'

const SPEC_VERSION = '2025.10'
const SCHEMAS = `https://www.designtokens.org/schemas/${SPEC_VERSION}`
const CSS_EXTENSION = 'com.azion.css'
const TAILWIND_SPACING_REM = 0.25
const DEFAULT_FONT = '{font-family.font-sans}'
const VIEWPORTS = Object.keys(breakpoints)

const PRIMITIVE_GROUPS = [
  ['palette', 'color', /^color-/],
  ['breakpoint', 'dimension', /^breakpoint-/],
  ['container', 'dimension', /^container-/],
  ['spacing-scale', 'dimension', /^spacing-/],
  ['size', 'dimension', /^size-/],
  ['radius', 'dimension', /^radius(-|$)/],
  ['border-width', 'dimension', /^border-width-\d/],
  ['ring-offset', 'dimension', /^ring-offset$/],
  ['blur', 'dimension', /^blur-/],
  ['perspective', 'dimension', /^perspective-/],
  ['opacity', 'number', /^opacity-/],
  ['font-weight', 'fontWeight', /^font-weight-/],
  ['font-family', 'fontFamily', /^font-/],
  ['line-height', 'number', /^(leading-|text-.+--line-height$)/],
  ['font-size', 'dimension', /^text-/],
  ['letter-spacing', 'dimension', /^tracking-(?!tighter$)/],
  ['drop-shadow', 'shadow', /^drop-shadow-/],
  ['inset-shadow', 'shadow', /^inset-shadow-/],
  ['easing', 'cubicBezier', /^ease-/]
]

const DTCG_TYPES = { color: 'color', length: 'dimension', number: 'number' }

const round = (value) => Number(value.toFixed(5))

const fail = (kind, value) => {
  throw new Error(`[theme] the design tokens format cannot hold this ${kind}: ${value}`)
}

const fromHex = (hex) => {
  if (!/^#([0-9a-f]{6}|[0-9a-f]{8})$/i.test(hex)) fail('color', hex)
  const bytes = hex.slice(1).match(/../g)
  const [red, green, blue, alpha = 1] = bytes.map((byte) => round(parseInt(byte, 16) / 255))
  const value = { colorSpace: 'srgb', components: [red, green, blue] }
  if (alpha !== 1) value.alpha = alpha
  return { ...value, hex: hex.slice(0, 7).toLowerCase() }
}

const fromRgb = (rgb) => {
  const parts = /^rgb\((\d+) (\d+) (\d+) \/ ([\d.]+)\)$/.exec(rgb)
  if (!parts) return fail('color', rgb)
  const channels = parts.slice(1, 4).map(Number)
  const hex = `#${channels.map((channel) => channel.toString(16).padStart(2, '0')).join('')}`
  return {
    colorSpace: 'srgb',
    components: channels.map((channel) => round(channel / 255)),
    alpha: Number(parts[4]),
    hex
  }
}

const toDimension = (css) => {
  if (css === '0') return { value: 0, unit: 'px' }
  const steps = /^calc\(var\(--spacing\) \* (\d+)\)$/.exec(css)
  if (steps) return { value: round(Number(steps[1]) * TAILWIND_SPACING_REM), unit: 'rem' }
  const parts = /^(-?[\d.]+)(px|rem)$/.exec(css)
  return parts ? { value: Number(parts[1]), unit: parts[2] } : fail('dimension', css)
}

const toNumber = (css) => {
  const ratio = /^calc\(([\d.]+) \/ ([\d.]+)\)$/.exec(css)
  const value = ratio ? round(Number(ratio[1]) / Number(ratio[2])) : Number(css)
  return Number.isFinite(value) ? value : fail('number', css)
}

const toCubicBezier = (css) => {
  const points = /^cubic-bezier\((.+)\)$/.exec(css)?.[1].split(',').map(Number)
  return points?.length === 4 ? points : fail('easing', css)
}

const toShadowLayer = (css) => {
  const [, inset, lengths, color] = /^(inset )?((?:-?[\d.]+(?:px)? )+)(rgb\(.+\))$/.exec(css) ?? []
  if (!color) return fail('shadow', css)
  const [offsetX, offsetY, blur = '0', spread = '0'] = lengths.trim().split(' ')
  const layer = {
    color: fromRgb(color),
    offsetX: toDimension(offsetX),
    offsetY: toDimension(offsetY),
    blur: toDimension(blur),
    spread: toDimension(spread)
  }
  return inset ? { ...layer, inset: true } : layer
}

const toShadow = (css) => {
  const layers = css.split(/, (?=0 |-?\d)/).map(toShadowLayer)
  return layers.length === 1 ? layers[0] : layers
}

const CONVERTERS = {
  color: fromHex,
  dimension: toDimension,
  number: toNumber,
  fontWeight: Number,
  fontFamily: (css) => css.split(',').map((name) => name.trim().replace(/^'|'$/g, '')),
  cubicBezier: toCubicBezier,
  duration: (css) => ({ value: parseFloat(css), unit: 'ms' }),
  shadow: toShadow
}

const withDescription = (token, purpose) => (purpose ? { ...token, $description: purpose } : token)

const groupOf = ($type, entries) => ({ $type, ...Object.fromEntries(entries) })

const cssNames = (values, prefix) =>
  Object.entries(values).map(([name, value]) => [`${prefix}-${name}`, value])

const convertEntries = (type, entries) =>
  entries.map(([name, css]) => [name, { $value: CONVERTERS[type](css) }])

const primitiveGroups = (semanticNames) => {
  const left = Object.entries(compilePrimitivesVars())
    .map(([name, css]) => [name.slice(2), css])
    .filter(([name]) => !semanticNames.has(name))
  const groups = {}
  for (const [group, type, pattern] of PRIMITIVE_GROUPS) {
    const own = left.filter(([name]) => pattern.test(name))
    for (const entry of own) left.splice(left.indexOf(entry), 1)
    groups[group] = groupOf(type, convertEntries(type, own))
  }
  groups.duration = groupOf(
    'duration',
    convertEntries('duration', cssNames(duration, 'transition-duration'))
  )
  Object.assign(
    groups.easing,
    Object.fromEntries(convertEntries('cubicBezier', cssNames(curve, 'ease')))
  )
  return groups
}

const pathIndex = (groups) =>
  new Map(
    Object.entries(groups).flatMap(([group, tokens]) =>
      Object.keys(tokens)
        .filter((name) => !name.startsWith('$'))
        .map((name) => [`--${name}`, `{${group}.${name}}`])
    )
  )

const colorGroups = (tokens, theme, paths) => {
  const references = colorReferences()[theme]
  const groups = {}
  for (const token of tokens) {
    const reference = paths.get(references[token.name])
    const value = { $value: reference ?? fromHex(token[theme]) }
    groups[token.group] ??= { $type: 'color' }
    groups[token.group][token.name.slice(2)] = withDescription(value, token.purpose)
  }
  return groups
}

const lengthValue = (css, type, paths) => {
  const target = /^var\((--[\w-]+)\)$/.exec(css)?.[1]
  return target ? (paths.get(target) ?? fail('reference', css)) : CONVERTERS[type](css)
}

const letterSpacing = (css = '0', fontSize) => {
  if (!css.endsWith('em') || css.endsWith('rem')) return toDimension(css)
  return { value: round(parseFloat(css) * fontSize.value), unit: fontSize.unit }
}

const TYPOGRAPHY_PROPS = [
  'font-family',
  'font-size',
  'font-weight',
  'letter-spacing',
  'line-height'
]

const typographyToken = (css, purpose, fonts) => {
  const fontSize = toDimension(css['font-size'])
  const token = {
    $value: {
      fontFamily: fonts.get(css['font-family']) ?? DEFAULT_FONT,
      fontSize,
      fontWeight: Number(css['font-weight'] ?? 400),
      letterSpacing: letterSpacing(css['letter-spacing'], fontSize),
      lineHeight: toNumber(css['line-height'])
    }
  }
  const rest = Object.entries(css).filter(([prop]) => !TYPOGRAPHY_PROPS.includes(prop))
  if (rest.length) token.$extensions = { [CSS_EXTENSION]: Object.fromEntries(rest) }
  return withDescription(token, purpose)
}

const hasOwnSize = (token) => /^[\d.]+rem$/.test(token.value['font-size'] ?? '')

const valueAt = (token, viewport) => {
  const steps = VIEWPORTS.slice(0, VIEWPORTS.indexOf(viewport) + 1)
  if (token.type === 'typography') {
    return Object.assign({}, token.value, ...steps.map((step) => token.breakpoints?.[step] ?? {}))
  }
  return steps.reduce((value, step) => token.breakpoints?.[step] ?? value, token.value)
}

const valueGroups = (tokens, viewport, { paths, fonts }) => {
  const groups = {}
  for (const token of tokens) {
    const type = DTCG_TYPES[token.type] ?? 'typography'
    const css = valueAt(token, viewport)
    groups[token.group] ??= { $type: type }
    groups[token.group][token.name.replace(/^--/, '')] =
      type === 'typography'
        ? typographyToken(css, token.purpose, fonts)
        : withDescription({ $value: lengthValue(css, type, paths) }, token.purpose)
  }
  return groups
}

const viewportContexts = (tokens, context) => {
  const contexts = { base: [] }
  for (const viewport of VIEWPORTS) {
    const steps = VIEWPORTS.slice(0, VIEWPORTS.indexOf(viewport) + 1)
    const changed = tokens.filter((token) => steps.some((step) => token.breakpoints?.[step]))
    contexts[viewport] = [valueGroups(changed, viewport, context)]
  }
  return contexts
}

const touchHeights = (paths) => ({
  height: groupOf(
    'dimension',
    Object.entries(heightOnTouch).map(([name, css]) => [
      name,
      withDescription({ $value: lengthValue(css, 'dimension', paths) }, tokenPurpose[`--${name}`])
    ])
  )
})

const touchTypography = (tokens, fonts) => ({
  typography: {
    $type: 'typography',
    ...Object.fromEntries(
      Object.entries(typographyOnTouch).map(([name, onTouch]) => {
        const token = tokens.find((entry) => entry.name === name)
        const css = {
          ...token.value,
          ...Object.fromEntries(
            Object.entries(onTouch).map(([prop, value]) => [
              prop.replace(/[A-Z]/g, (letter) => `-${letter.toLowerCase()}`),
              value
            ])
          )
        }
        return [name, typographyToken(css, token.purpose, fonts)]
      })
    )
  }
})

const shadowGroup = (shadows) => ({
  shadow: groupOf('shadow', convertEntries('shadow', cssNames(shadows, 'shadow')))
})

const file = (description, groups) => ({
  $schema: `${SCHEMAS}/format.json`,
  $description: description,
  ...groups
})

export const buildDesignTokens = () => {
  const { tokens } = buildTokenExport()
  const colors = tokens.filter((token) => token.type === 'color')
  const values = tokens.filter(
    (token) =>
      token.type === 'length' ||
      token.type === 'number' ||
      (token.type === 'typography' && hasOwnSize(token))
  )

  const semanticNames = new Set(tokens.map((token) => token.name.replace(/^--/, '')))
  const shadowNames = Object.keys(shadow).map((name) => `shadow-${name}`)
  const primitives = primitiveGroups(new Set([...semanticNames, ...shadowNames]))
  const paths = pathIndex(primitives)
  for (const token of tokens.filter(({ name }) => name.startsWith('--'))) {
    paths.set(token.name, `{${token.group}.${token.name.slice(2)}}`)
  }
  const fonts = new Map(
    Object.entries(compilePrimitivesVars())
      .filter(([name]) => paths.get(name)?.startsWith('{font-family.'))
      .map(([name, css]) => [css, paths.get(name)])
  )
  const context = { paths, fonts }

  return {
    'base.tokens.json': file('Azion theme: the values light and dark share.', {
      ...primitives,
      ...valueGroups(values, 'base', context)
    }),
    'light.tokens.json': file('Azion theme: the light colors and shadows.', {
      ...colorGroups(colors, 'light', paths),
      ...shadowGroup(shadow)
    }),
    'dark.tokens.json': file('Azion theme: the dark colors and shadows.', {
      ...colorGroups(colors, 'dark', paths),
      ...shadowGroup(shadowDark)
    }),
    'azion.resolver.json': {
      $schema: `${SCHEMAS}/resolver.json`,
      name: 'Azion theme',
      version: SPEC_VERSION,
      sets: { base: { sources: [{ $ref: 'base.tokens.json' }] } },
      modifiers: {
        theme: {
          description: 'The color theme.',
          contexts: {
            light: [{ $ref: 'light.tokens.json' }],
            dark: [{ $ref: 'dark.tokens.json' }]
          },
          default: 'light'
        },
        viewport: {
          description: 'The window is at least this wide: the breakpoint tokens hold the widths.',
          contexts: viewportContexts(
            values.filter((token) => token.breakpoints),
            context
          ),
          default: 'base'
        },
        pointer: {
          description: 'The main pointer: coarse is a finger, fine is a mouse.',
          contexts: {
            fine: [],
            coarse: [{ ...touchHeights(paths), ...touchTypography(values, fonts) }]
          },
          default: 'fine'
        }
      },
      resolutionOrder: [
        { $ref: '#/sets/base' },
        { $ref: '#/modifiers/theme' },
        { $ref: '#/modifiers/viewport' },
        { $ref: '#/modifiers/pointer' }
      ]
    }
  }
}
