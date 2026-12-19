import type {
  RegistrationFrameCorner,
  RegistrationFrameDeprecatedCorner,
  RegistrationFrameDeprecatedSide,
  RegistrationFrameSide
} from '../registration-frame.vue'

const SIDE_REPLACEMENTS: Readonly<Record<RegistrationFrameDeprecatedSide, 'start' | 'end'>> = {
  left: 'start',
  right: 'end'
}

const CORNER_REPLACEMENTS: Readonly<
  Record<RegistrationFrameDeprecatedCorner, RegistrationFrameCorner>
> = {
  'top-left': 'top-start',
  'top-right': 'top-end',
  'bottom-left': 'bottom-start',
  'bottom-right': 'bottom-end'
}

const devWarnings = (import.meta as ImportMeta & { env?: { DEV?: boolean } }).env?.DEV === true

const warned = new Set<string>()

function warnDeprecated(prop: string, value: string, next: string): void {
  const key = `${prop}:${value}`
  if (!devWarnings || warned.has(key)) return
  warned.add(key)
  console.warn(
    `[azion-ui] <RegistrationFrame>: ${prop} value "${value}" is deprecated, use "${next}". ` +
      'The physical side names are removed in 7.0.'
  )
}

const isDeprecatedSide = (value: string): value is RegistrationFrameDeprecatedSide =>
  Object.hasOwn(SIDE_REPLACEMENTS, value)

const isDeprecatedCorner = (value: string): value is RegistrationFrameDeprecatedCorner =>
  Object.hasOwn(CORNER_REPLACEMENTS, value)

export function logicalSide<T extends RegistrationFrameSide>(
  prop: string,
  side: T | RegistrationFrameDeprecatedSide
): T | 'start' | 'end' {
  if (!isDeprecatedSide(side)) return side
  warnDeprecated(prop, side, SIDE_REPLACEMENTS[side])
  return SIDE_REPLACEMENTS[side]
}

export function logicalCorner(
  prop: string,
  corner: RegistrationFrameCorner | RegistrationFrameDeprecatedCorner
): RegistrationFrameCorner {
  if (!isDeprecatedCorner(corner)) return corner
  warnDeprecated(prop, corner, CORNER_REPLACEMENTS[corner])
  return CORNER_REPLACEMENTS[corner]
}
