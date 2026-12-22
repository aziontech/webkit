const STEP = 16
const BIG_STEP = 64

export function splitNudgeDelta(
  event: globalThis.KeyboardEvent,
  position: 'bottom' | 'side',
  dir: string,
  range: number
): number {
  if (event.key === 'Home') return -range
  if (event.key === 'End') return range
  const step = event.shiftKey ? BIG_STEP : STEP
  const grow = position === 'bottom' ? 'ArrowUp' : dir === 'rtl' ? 'ArrowRight' : 'ArrowLeft'
  const shrink = position === 'bottom' ? 'ArrowDown' : dir === 'rtl' ? 'ArrowLeft' : 'ArrowRight'
  if (event.key === grow) return step
  if (event.key === shrink) return -step
  return 0
}
