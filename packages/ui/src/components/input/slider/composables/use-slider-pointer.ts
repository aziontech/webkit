import { type MaybeRefOrGetter, readonly, type Ref, ref, toValue } from 'vue'

import { resolveDirection } from '../../../../composables/use-direction'
import { nearestThumbOf, type SliderScale, snapTo, thumbIndexOf } from '../lib/slider-scale'

export interface UseSliderPointerOptions<TCommit> {
  controlEl: Ref<HTMLElement | null>
  scale: MaybeRefOrGetter<SliderScale>
  values: MaybeRefOrGetter<number[]>
  vertical: MaybeRefOrGetter<boolean>
  range: MaybeRefOrGetter<boolean>
  disabled: MaybeRefOrGetter<boolean>
  readonly: MaybeRefOrGetter<boolean>
  setThumb: (index: number, value: number) => TCommit | null
  commit: (value: TCommit) => void
}

export interface UseSliderPointerReturn {
  dragging: Readonly<Ref<number | null>>
  onPointerdown: (event: PointerEvent) => void
  onPointermove: (event: PointerEvent) => void
  onPointerup: () => void
}

const FOCUS_QUIETLY = { preventScroll: true, focusVisible: false }

function rawValueOf(
  control: HTMLElement | null,
  event: PointerEvent,
  scale: SliderScale,
  vertical: boolean
): number {
  if (!control) return scale.min
  const rect = control.getBoundingClientRect()
  const thumb = control.querySelector<HTMLElement>('[data-thumb-index]')
  const inset = (thumb?.offsetWidth ?? 0) / 2
  const length = (vertical ? rect.height : rect.width) - inset * 2
  if (length <= 0) return scale.min
  const offset = vertical
    ? rect.bottom - inset - event.clientY
    : resolveDirection(control) === 'rtl'
      ? rect.right - inset - event.clientX
      : event.clientX - rect.left - inset
  return scale.min + (offset / length) * (scale.max - scale.min)
}

function rangeOf<T>(options: UseSliderPointerOptions<T>): [number, number] | null {
  if (!toValue(options.range)) return null
  const { min, max } = toValue(options.scale)
  const [start = min, end = max] = toValue(options.values)
  return [start, end]
}

function capturePointer(control: HTMLElement | null, pointerId: number): void {
  try {
    control?.setPointerCapture(pointerId)
  } catch {
    return
  }
}

export function useSliderPointer<TCommit>(
  options: UseSliderPointerOptions<TCommit>
): UseSliderPointerReturn {
  const dragging = ref<number | null>(null)
  let committed: TCommit | null = null
  let tied = false
  let grabOffset = 0

  const inputAt = (index: number): HTMLInputElement | null =>
    options.controlEl.value?.querySelector(`[data-thumb-index="${index}"] input`) ?? null

  const rawValueAt = (event: PointerEvent) =>
    rawValueOf(options.controlEl.value, event, toValue(options.scale), toValue(options.vertical))

  function onPointerdown(event: PointerEvent) {
    if (toValue(options.disabled) || event.button !== 0) return
    const raw = rawValueAt(event)
    const grabbed = thumbIndexOf(event)
    const range = rangeOf(options)
    const index = grabbed ?? nearestThumbOf(raw, range)
    inputAt(index)?.focus(FOCUS_QUIETLY)
    if (toValue(options.readonly)) return
    capturePointer(options.controlEl.value, event.pointerId)
    if (grabbed === null) startTrackPress(index, raw)
    else startGrab(index, raw, range !== null && range[0] === range[1])
  }

  function startTrackPress(index: number, raw: number) {
    tied = false
    grabOffset = 0
    dragging.value = index
    committed = options.setThumb(index, raw)
  }

  function startGrab(index: number, raw: number, coincident: boolean) {
    tied = coincident
    grabOffset = raw - (toValue(options.values)[index] ?? raw)
    dragging.value = index
    committed = null
  }

  function onPointermove(event: PointerEvent) {
    if (dragging.value === null) return
    const raw = rawValueAt(event) - grabOffset
    if (tied) {
      const current = toValue(options.values)[0] ?? toValue(options.scale).min
      const next = snapTo(toValue(options.scale), raw)
      if (next === current) return
      tied = false
      dragging.value = next < current ? 0 : 1
      inputAt(dragging.value)?.focus(FOCUS_QUIETLY)
    }
    committed = options.setThumb(dragging.value, raw) ?? committed
  }

  function onPointerup() {
    if (dragging.value === null) return
    dragging.value = null
    tied = false
    if (committed !== null) options.commit(committed)
    committed = null
  }

  return { dragging: readonly(dragging), onPointerdown, onPointermove, onPointerup }
}
