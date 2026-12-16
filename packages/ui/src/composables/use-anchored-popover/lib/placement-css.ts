import type { Direction } from '../../use-direction'
import type { Align, PhysicalSide, Side } from '../../use-placement'

export interface PhysicalPlacement {
  /** The screen side of the anchor the panel sits on. */
  side: PhysicalSide
  /** Alignment on the cross axis, in screen terms: `start` is the left or top edge. */
  align: Align
}

export interface PlacementGeometry {
  /** Gap between the anchor and the panel, in px. */
  sideOffset: number
  /** Shift away from the aligned edge, in px. */
  alignOffset: number
  /** Distance kept from the viewport edges, in px. */
  padding: { x: number; y: number }
}

export type CssDeclarations = Record<string, string>

type Edge = 'top' | 'right' | 'bottom' | 'left'

const OPPOSITE_EDGE: Record<Edge, Edge> = {
  top: 'bottom',
  bottom: 'top',
  left: 'right',
  right: 'left'
}

const MIRRORED_ALIGN: Record<Align, Align> = { start: 'end', center: 'center', end: 'start' }

export const MAX_HEIGHT_VARIABLE = '--anchored-popover-max-height'
export const MAX_WIDTH_VARIABLE = '--anchored-popover-max-width'

export function isVerticalSide(side: PhysicalSide): boolean {
  return side === 'top' || side === 'bottom'
}

export function toPhysicalPlacement(side: Side, align: Align, dir: Direction): PhysicalPlacement {
  const rtl = dir === 'rtl'
  if (side === 'top' || side === 'bottom') {
    return { side, align: rtl ? MIRRORED_ALIGN[align] : align }
  }
  return { side: (side === 'start') === rtl ? 'right' : 'left', align }
}

export function toLogicalSide(side: PhysicalSide, dir: Direction): Side {
  if (isVerticalSide(side)) return side as Side
  return (side === 'left') === (dir === 'rtl') ? 'end' : 'start'
}

export function toLogicalAlign(placement: PhysicalPlacement, dir: Direction): Align {
  if (!isVerticalSide(placement.side) || dir !== 'rtl') return placement.align
  return MIRRORED_ALIGN[placement.align]
}

export function popupOrigin({ side, align }: PhysicalPlacement): string {
  if (isVerticalSide(side)) {
    const vertical = side === 'top' ? 'bottom' : 'top'
    const horizontal = align === 'start' ? 'left' : align === 'end' ? 'right' : 'center'
    return `${vertical} ${horizontal}`
  }
  const horizontal = side === 'left' ? 'right' : 'left'
  const vertical = align === 'start' ? 'top' : align === 'end' ? 'bottom' : 'center'
  return `${vertical} ${horizontal}`
}

export function positionArea({ side, align }: PhysicalPlacement): string {
  const vertical = isVerticalSide(side)
  const span =
    align === 'center'
      ? 'span-all'
      : vertical
        ? align === 'start'
          ? 'span-right'
          : 'span-left'
        : align === 'start'
          ? 'span-bottom'
          : 'span-top'
  return `${side} ${span}`
}

const px = (value: number): string => (value === 0 ? '0' : `${value}px`)

const cap = (variable: string, offset: number): string =>
  offset === 0 ? `min(var(${variable}), 100%)` : `min(var(${variable}), calc(100% - ${offset}px))`

export function placementDeclarations(
  placement: PhysicalPlacement,
  geometry: PlacementGeometry,
  capped = false
): CssDeclarations {
  const vertical = isVerticalSide(placement.side)
  const far = placement.side as Edge
  const near = OPPOSITE_EDGE[far]
  const [crossStart, crossEnd]: [Edge, Edge] = vertical ? ['left', 'right'] : ['top', 'bottom']
  const mainPadding = px(vertical ? geometry.padding.y : geometry.padding.x)
  const crossPadding = px(vertical ? geometry.padding.x : geometry.padding.y)
  const inset: Record<Edge, string> = { top: '0', right: '0', bottom: '0', left: '0' }
  const margin: Record<Edge, string> = { top: '0', right: '0', bottom: '0', left: '0' }
  inset[far] = mainPadding
  margin[near] = px(geometry.sideOffset)
  const crossOffset = placement.align === 'center' ? 0 : geometry.alignOffset
  if (placement.align === 'start') {
    inset[crossEnd] = crossPadding
    margin[crossStart] = px(crossOffset)
  } else if (placement.align === 'end') {
    inset[crossStart] = crossPadding
    margin[crossEnd] = px(crossOffset)
  } else {
    inset[crossStart] = crossPadding
    inset[crossEnd] = crossPadding
  }
  const declarations: CssDeclarations = {
    'position-area': positionArea(placement),
    top: inset.top,
    right: inset.right,
    bottom: inset.bottom,
    left: inset.left,
    'margin-top': margin.top,
    'margin-right': margin.right,
    'margin-bottom': margin.bottom,
    'margin-left': margin.left
  }
  if (!capped) return declarations
  return {
    ...declarations,
    'max-height': cap(MAX_HEIGHT_VARIABLE, vertical ? geometry.sideOffset : crossOffset),
    'max-width': cap(MAX_WIDTH_VARIABLE, vertical ? crossOffset : geometry.sideOffset)
  }
}

export function availableSpace(
  { side }: PhysicalPlacement,
  anchor: { top: number; right: number; bottom: number; left: number },
  viewport: { width: number; height: number }
): number {
  if (side === 'bottom') return viewport.height - anchor.bottom
  if (side === 'top') return anchor.top
  if (side === 'right') return viewport.width - anchor.right
  return anchor.left
}

const OPPOSITE_SIDE: Record<Side, Side> = { top: 'bottom', bottom: 'top', start: 'end', end: 'start' }

function withMirrors(placements: PhysicalPlacement[]): PhysicalPlacement[] {
  return [...placements, ...placements.map((item) => ({ ...item, align: MIRRORED_ALIGN[item.align] }))]
}

export function candidatePlacements(
  side: Side | 'auto',
  align: Align,
  autoSides: readonly Side[],
  flip: boolean,
  dir: Direction
): PhysicalPlacement[] {
  const toPlacements = (sides: readonly Side[]) =>
    sides.map((item) => toPhysicalPlacement(item, align, dir))
  const groups: PhysicalPlacement[][] =
    side === 'auto'
      ? [withMirrors(toPlacements(autoSides))]
      : !flip
        ? [withMirrors(toPlacements([side]))]
        : side === 'top' || side === 'bottom'
          ? [withMirrors(toPlacements([side, OPPOSITE_SIDE[side]]))]
          : [
              withMirrors(toPlacements([side, OPPOSITE_SIDE[side]])),
              withMirrors(toPlacements(['bottom', 'top']))
            ]
  const seen = new Set<string>()
  return groups.flat().filter((item) => {
    const key = positionArea(item)
    if (seen.has(key)) return false
    seen.add(key)
    return true
  })
}
