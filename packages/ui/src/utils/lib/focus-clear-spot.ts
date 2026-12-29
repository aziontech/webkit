export interface Box {
  left: number
  right: number
  top: number
  bottom: number
}

export interface ClearSpot {
  box: Box
  /** The `translate` value that takes the piece there; `100%` keeps it right when the piece changes height. */
  translate: string
  /** The piece keeps its block edge and moves to the opposite inline side. */
  across: boolean
}

const RING = 4
const GAP = 14

export const isOver = (piece: Box, target: Box): boolean =>
  piece.left < target.right + RING &&
  piece.right > target.left - RING &&
  piece.top < target.bottom + RING &&
  piece.bottom > target.top - RING

export const homeBox = (piece: HTMLElement): Box => {
  const style = getComputedStyle(piece)
  const top = Number.parseFloat(style.top) || 0
  const left = (Number.parseFloat(style.left) || 0) + new DOMMatrixReadOnly(style.transform).m41
  return { left, right: left + piece.offsetWidth, top, bottom: top + piece.offsetHeight }
}

export const sitsAtBottom = (home: Box): boolean => window.innerHeight - home.bottom < home.top

const safeEdges = (): { top: number; bottom: number } => {
  const probe = document.createElement('div')
  probe.style.cssText =
    'position:fixed;visibility:hidden;pointer-events:none;left:0;width:0;' +
    'top:max(var(--spacing-md),env(safe-area-inset-top));bottom:max(var(--spacing-md),env(safe-area-inset-bottom))'
  document.body.append(probe)
  const { top, bottom } = probe.getBoundingClientRect()
  probe.remove()
  return { top, bottom }
}

const acrossSpot = (home: Box, target: Box): ClearSpot | null => {
  const shift = window.innerWidth - home.right - home.left
  const box = { ...home, left: home.left + shift, right: home.right + shift }
  return isOver(box, target) ? null : { box, translate: `${shift}px 0`, across: true }
}

export const clearSpot = (home: Box, target: Box, others: Box[]): ClearSpot | null => {
  const down = sitsAtBottom(home)
  const height = home.bottom - home.top
  const edges = safeEdges()
  const at = (top: number): Box => ({ ...home, top, bottom: top + height })
  const edge = at(down ? edges.top : edges.bottom - height)
  const beside = others.reduce(
    (box, other) =>
      isOver(box, other) ? at(down ? other.bottom + GAP : other.top - GAP - height) : box,
    edge
  )
  const box = [beside, edge].find(
    (spot) => !isOver(spot, target) && spot.top >= 0 && spot.bottom <= window.innerHeight
  )
  if (!box) return acrossSpot(home, target)
  const translate = down
    ? `0 calc(${box.top - home.bottom}px + 100%)`
    : `0 calc(${box.bottom - home.top}px - 100%)`
  return { box, translate, across: false }
}
