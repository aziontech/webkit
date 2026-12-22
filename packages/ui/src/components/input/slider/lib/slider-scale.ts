import { roundToDecimals } from '../../../../utils/step-math'

export interface SliderScale {
  min: number
  max: number
  step: number
}

const MAX_TICK_POSITIONS = 21
const LARGE_STEP = 10
export const NAVIGATION_KEYS = new Set([
  'ArrowLeft',
  'ArrowRight',
  'ArrowUp',
  'ArrowDown',
  'PageUp',
  'PageDown',
  'Home',
  'End'
])

export function fractionIn(scale: SliderScale, value: number): number {
  const span = scale.max - scale.min
  if (span <= 0) return 0
  return Math.min(1, Math.max(0, (value - scale.min) / span))
}

const offsetOf = (fraction: number) =>
  `calc(var(--spacing) * 2 + (100% - var(--spacing) * 4) * ${fraction})`

export function fillStyleOf(fractions: number[], range: boolean, vertical: boolean) {
  const [first = 0, last = first] = fractions
  const from = range ? offsetOf(first) : '0'
  const to = `calc(100% - ${offsetOf(last)})`
  return vertical ? { bottom: from, top: to } : { insetInlineStart: from, insetInlineEnd: to }
}

export const thumbStyleOf = (fraction: number, vertical: boolean) =>
  vertical ? { bottom: offsetOf(fraction) } : { insetInlineStart: offsetOf(fraction) }

const stepsIn = (scale: SliderScale) => Math.floor((scale.max - scale.min) / scale.step + 1e-9)

export function snapTo(scale: SliderScale, value: number): number {
  const steps = Math.round((value - scale.min) / scale.step)
  const reachable = Math.max(0, Math.min(stepsIn(scale), steps))
  return roundToDecimals(scale.min + reachable * scale.step, scale.min, scale.step)
}

export function referencesIn(scale: SliderScale, values: number[]): number[] {
  return [...new Set(values)]
    .filter((value) => value >= scale.min && value <= scale.max)
    .sort((a, b) => a - b)
}

export function stepValuesOf(scale: SliderScale, ticks: boolean): number[] {
  const span = scale.max - scale.min
  if (!ticks || span <= 0 || scale.step <= 0) return []
  const positions = stepsIn(scale) + 1
  if (positions > MAX_TICK_POSITIONS) return []
  return Array.from({ length: positions }, (_, index) => scale.min + index * scale.step)
}

export function tickMarksOf(scale: SliderScale, values: number[]) {
  return [...new Set(values)]
    .sort((a, b) => a - b)
    .map((value) => ({ value, fraction: fractionIn(scale, value) }))
}

export function referenceLabelsOf(
  scale: SliderScale,
  references: number[],
  label: (value: number) => string
) {
  const last = references.length - 1
  return references.map((value, index) => ({
    value,
    fraction: fractionIn(scale, value),
    label: label(value),
    align: last === 0 ? 'center' : index === 0 ? 'start' : index === last ? 'end' : 'center'
  }))
}

export function keyTargetOf(
  event: KeyboardEvent,
  current: number,
  bounds: [number, number],
  step: number,
  rtl: boolean
): number | undefined {
  const [low, high] = bounds
  if (event.key === 'Home') return low
  if (event.key === 'End') return high
  const large = step * LARGE_STEP
  if (event.key === 'PageUp') return current + large
  if (event.key === 'PageDown') return current - large
  const signs: Partial<Record<string, number>> = {
    ArrowUp: 1,
    ArrowDown: -1,
    ArrowRight: rtl ? -1 : 1,
    ArrowLeft: rtl ? 1 : -1
  }
  const sign = signs[event.key]
  if (sign === undefined) return undefined
  return current + sign * (event.shiftKey ? large : step)
}

export function thumbIndexOf(event: PointerEvent): number | null {
  const target = event.target
  if (!(target instanceof Element)) return null
  const thumb = target.closest('[data-thumb-index]')
  const index = thumb?.getAttribute('data-thumb-index')
  return index == null ? null : Number(index)
}

export function nearestThumbOf(value: number, range: [number, number] | null): number {
  if (!range) return 0
  const [start, end] = range
  if (value <= start) return 0
  if (value >= end) return 1
  return value - start <= end - value ? 0 : 1
}
