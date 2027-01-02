import type { Align, CollisionPadding, PhysicalSide, Rect } from '../../use-placement'
import { availableSpace, type PhysicalPlacement, type PlacementGeometry } from './placement-css'

export interface PanelLimits {
  /** The panel the limits were read from. */
  panel: globalThis.HTMLElement
  /** The panel's own max-height, before anchoring caps it. */
  maxHeight: string
  /** The panel's own max-width, before anchoring caps it. */
  maxWidth: string
}

const readLimit = (value: string, fallback: string): string =>
  !value || value === 'none' ? fallback : value

export function readPanelLimits(panel: globalThis.HTMLElement): PanelLimits {
  const style = globalThis.getComputedStyle(panel)
  return {
    panel,
    maxHeight: readLimit(style.maxHeight, '100vh'),
    maxWidth: readLimit(style.maxWidth, '100vw')
  }
}

export function resolvePadding(padding: CollisionPadding | undefined): { x: number; y: number } {
  if (padding === undefined) return { x: 8, y: 8 }
  if (typeof padding === 'number') return { x: padding, y: padding }
  return { x: padding.x, y: padding.y }
}

function measureSide(trigger: Rect, panel: Rect): PhysicalSide {
  if (panel.top >= trigger.bottom - 1) return 'bottom'
  if (panel.bottom <= trigger.top + 1) return 'top'
  return panel.left >= trigger.right - 1 ? 'right' : 'left'
}

export function measurePlacement(trigger: Rect, panel: Rect): PhysicalPlacement {
  const side = measureSide(trigger, panel)
  const vertical = side === 'top' || side === 'bottom'
  const startGap = Math.abs(vertical ? panel.left - trigger.left : panel.top - trigger.top)
  const endGap = Math.abs(vertical ? panel.right - trigger.right : panel.bottom - trigger.bottom)
  let align: Align = 'center'
  if (startGap <= 1 && endGap > 1) align = 'start'
  else if (endGap <= 1 && startGap > 1) align = 'end'
  return { side, align }
}

export function samePlacement(current: PhysicalPlacement | null, next: PhysicalPlacement): boolean {
  return current !== null && current.side === next.side && current.align === next.align
}

export interface OpeningBox {
  /** The trigger box when the panel opened. */
  anchor: Rect
  /** Viewport width then. */
  width: number
  /** Viewport height then. */
  height: number
}

export function readBox(trigger: globalThis.HTMLElement, last: OpeningBox | null): OpeningBox {
  const anchor = trigger.getBoundingClientRect()
  const { innerWidth: width, innerHeight: height } = globalThis
  const unmoved =
    last?.height === height &&
    last.width === width &&
    (['top', 'right', 'bottom', 'left'] as const).every(
      (edge) => last.anchor[edge] === anchor[edge]
    )
  return unmoved ? last : { anchor, width, height }
}

export function tallestRoom(
  placements: PhysicalPlacement[],
  { anchor, height }: OpeningBox,
  { sideOffset, alignOffset, padding }: PlacementGeometry
): number {
  const rooms = placements.map(({ side, align }) => {
    if (side === 'top') return anchor.top - sideOffset
    if (side === 'bottom') return height - anchor.bottom - sideOffset
    if (align === 'center') return height - padding.y
    return (align === 'start' ? height - anchor.top : anchor.bottom) - alignOffset
  })
  return Math.floor(Math.max(...rooms) - padding.y)
}

export function spaceBeside(
  box: OpeningBox | null
): ((placement: PhysicalPlacement) => number) | null {
  return box ? (placement) => availableSpace(placement, box.anchor, box) : null
}
