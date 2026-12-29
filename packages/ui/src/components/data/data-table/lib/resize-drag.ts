import { eventDirection } from '../../../../composables/use-direction'

export type PointerLike = MouseEvent | TouchEvent

const pointX = (e: PointerLike): number =>
  'touches' in e ? (e.touches[0]?.clientX ?? 0) : e.clientX

export const dragListeners = (
  onMove: (e: PointerLike) => void,
  onEnd: (e: PointerLike) => void
): (() => void) => {
  const doc = globalThis.document
  const end = (e: PointerLike): void => {
    onEnd(e)
    stop()
  }
  const stop = (): void => {
    doc.removeEventListener('mousemove', onMove)
    doc.removeEventListener('mouseup', end)
    doc.removeEventListener('touchmove', onMove)
    doc.removeEventListener('touchend', end)
    doc.removeEventListener('touchcancel', end)
  }
  doc.addEventListener('mousemove', onMove)
  doc.addEventListener('mouseup', end)
  doc.addEventListener('touchmove', onMove, { passive: false })
  doc.addEventListener('touchend', end)
  doc.addEventListener('touchcancel', end)
  return stop
}

export const headOf = (
  event: PointerLike
): { headEl: HTMLElement | null; headerRow: HTMLElement | null } => {
  const headEl = (event.currentTarget as HTMLElement | null)?.closest<HTMLElement>('th') ?? null
  return { headEl, headerRow: headEl?.closest<HTMLElement>('tr') ?? null }
}

export const headFor = (root: HTMLElement | null, id: string): HTMLElement | null =>
  root?.querySelector<HTMLElement>(`th[data-column-id="${globalThis.CSS.escape(id)}"]`) ?? null

export const widthFollower = (
  start: PointerLike,
  startWidth: number
): ((move: PointerLike) => number) => {
  const startX = pointX(start)
  const sign = eventDirection(start) === 'rtl' ? -1 : 1
  return (move) => Math.round(startWidth + sign * (pointX(move) - startX))
}
