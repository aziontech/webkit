/** A box measured against the band's region, in pixels. */
export interface ConnectorsSectionRect {
  /** Distance of the left edge from the region's left edge. */
  left: number
  /** Distance of the right edge from the region's left edge. */
  right: number
  /** Distance of the top edge from the region's top edge. */
  top: number
  /** Distance of the bottom edge from the region's top edge. */
  bottom: number
}

/** The rendered layout the connectors are routed through. */
export interface ConnectorsSectionGeometry {
  /** Width of the region. */
  width: number
  /** Height of the region. */
  height: number
  /** The statement the connectors dock into. */
  hub: ConnectorsSectionRect
  /** The mark tiles, in the order of the marks. */
  tiles: ConnectorsSectionRect[]
}

/** One connector drawn from a tile into the statement. */
export interface ConnectorsSectionConnector {
  /** Stable key of the connector, the name of its mark. */
  key: string
  /** Id of the gradient the connector is stroked with. */
  gradientId: string
  /** SVG path data of the connector. */
  line: string
  /** End points of the gradient along the connector, in user space. */
  gradient: { x1: number; y1: number; x2: number; y2: number }
  /** Delay of the connector's packet within the shared cycle, as an SVG clock value. */
  begin: string
}

/** Where a tile sits in the side layout, in percent of the region. */
export interface ConnectorsSectionPlace {
  /** Distance from the inline-start edge. */
  inset: number
  /** Distance from the top edge. */
  top: number
}

export const CONNECTORS_CYCLE = 3.6
export const CONNECTORS_ARRIVAL = 0.4

const TOP = 20
const BOTTOM = 80
const LANE = 40
const RADIUS = 20

export function splitHalves<T>(items: readonly T[]): [T[], T[]] {
  const half = Math.ceil(items.length / 2)
  return [items.slice(0, half), items.slice(half)]
}

export function tilePlace(count: number, index: number, closing: boolean): ConnectorsSectionPlace {
  const top = count === 1 ? 50 : TOP + ((BOTTOM - TOP) * index) / (count - 1)
  const offset = count > 2 && index === Math.floor(count / 2) ? 5 : 10
  return { inset: closing ? 100 - offset : offset, top }
}

function across(startX: number, startY: number, endX: number, endY: number): string {
  const direction = Math.sign(endX - startX)
  const turnX = startX + (endX - startX) * 0.4
  const drop = endY - startY
  if (Math.abs(drop) < 1) return `M ${startX} ${startY} H ${endX}`
  const vertical = Math.sign(drop)
  const radius = Math.min(RADIUS, Math.abs(drop) / 2, Math.abs(turnX - startX))
  return [
    `M ${startX} ${startY}`,
    `H ${turnX - direction * radius}`,
    `Q ${turnX} ${startY} ${turnX} ${startY + vertical * radius}`,
    `V ${endY - vertical * radius}`,
    `Q ${turnX} ${endY} ${turnX + direction * radius} ${endY}`,
    `H ${endX}`
  ].join(' ')
}

function rise(startX: number, startY: number, turnY: number, endX: number, endY: number): string {
  const run = endX - startX
  if (Math.abs(run) < 1) return `M ${startX} ${startY} V ${endY}`
  const direction = Math.sign(run)
  const radius = Math.max(
    0,
    Math.min(RADIUS, Math.abs(run) / 2, startY - turnY, turnY - endY)
  )
  return [
    `M ${startX} ${startY}`,
    `V ${turnY + radius}`,
    `Q ${startX} ${turnY} ${startX + direction * radius} ${turnY}`,
    `H ${endX - direction * radius}`,
    `Q ${endX} ${turnY} ${endX} ${turnY - radius}`,
    `V ${endY}`
  ].join(' ')
}

const delay = (count: number, index: number): string =>
  `${((CONNECTORS_CYCLE / count) * index).toFixed(2)}s`

export function sideConnectors(
  geometry: ConnectorsSectionGeometry,
  keys: readonly string[],
  uid: string
): ConnectorsSectionConnector[] {
  const { hub, tiles } = geometry
  if (tiles.length !== keys.length) return []
  const hubX = (hub.left + hub.right) / 2
  const hubY = (hub.top + hub.bottom) / 2
  const [opening, closing] = splitHalves(keys.map((key, index) => ({ key, tile: tiles[index] })))
  return [opening, closing].flatMap((half, side) =>
    half.map(({ key, tile }, index) => {
      const before = (tile.left + tile.right) / 2 < hubX
      const startX = before ? tile.right : tile.left
      const startY = (tile.top + tile.bottom) / 2
      const endX = before ? hub.left : hub.right
      const endY = hubY + (index - (half.length - 1) / 2) * LANE
      return {
        key,
        gradientId: `${uid}c${side}n${index}`,
        line: across(startX, startY, endX, endY),
        gradient: { x1: startX, y1: 0, x2: endX, y2: 0 },
        begin: delay(half.length, index)
      }
    })
  )
}

export function stackConnectors(
  geometry: ConnectorsSectionGeometry,
  keys: readonly string[],
  uid: string
): ConnectorsSectionConnector[] {
  const { width, hub, tiles } = geometry
  const count = keys.length
  if (count === 0 || tiles.length !== count) return []
  const centerX = width / 2
  const rowTop = Math.min(...tiles.map((tile) => tile.top))
  const span = rowTop - hub.bottom
  const outermost = Math.max((count - 1) / 2, 1)
  return keys.map((key, index) => {
    const tile = tiles[index]
    const startX = (tile.left + tile.right) / 2
    const offset = index - (count - 1) / 2
    const endX = centerX + offset * LANE
    const turnY = rowTop - span * (0.3 + (0.4 * Math.abs(offset)) / outermost)
    return {
      key,
      gradientId: `${uid}s${index}`,
      line: rise(startX, tile.top, turnY, endX, hub.bottom),
      gradient: { x1: 0, y1: tile.top, x2: 0, y2: hub.bottom },
      begin: delay(count, index)
    }
  })
}
