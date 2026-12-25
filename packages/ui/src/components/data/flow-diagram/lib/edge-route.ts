import type { FlowDiagramSeverity } from '../types'
import { type Origin, originOf } from './connector-links'
import type { MapEdge } from './map-tree'

interface Box {
  start: number
  end: number
  middle: number
}

export interface MapPoint {
  key: string
  x: number
  y: number
}

export interface MapPath {
  key: string
  from: string
  to: string
  d: string
  label: string
  x: number
  y: number
  ends: [MapPoint, MapPoint]
  severity: FlowDiagramSeverity | null
  step: number | null
  dashed: boolean
}

const isRtl = (el: HTMLElement): boolean => getComputedStyle(el).direction === 'rtl'

const boxOf = (el: Element, origin: Origin, width: number, rtl: boolean): Box => {
  const rect = el.getBoundingClientRect()
  const anchor = el
    .querySelector(':scope > [data-slot=flow-diagram-anchor]')
    ?.getBoundingClientRect()
  const left = (rect.left - origin.left) / origin.scale
  const right = (rect.right - origin.left) / origin.scale
  const level = anchor ?? rect
  return {
    start: rtl ? width - right : left,
    end: rtl ? width - left : right,
    middle: ((level.top + level.bottom) / 2 - origin.top) / origin.scale
  }
}

interface Draw {
  across: (x: number) => number
  down: (y: number) => number
}

const routeOne = (edge: MapEdge, from: Box, to: Box, stops: Box[], draw: Draw): MapPath => {
  const { across, down } = draw
  const back = to.start < from.end
  const first = back ? from.start : from.end
  const parts = [`M${across(first)} ${down(from.middle)}`]
  let x = first
  let y = from.middle
  const marks: { x: number; y: number }[] = []
  const curve = (toX: number, toY: number): void => {
    const mid = back ? Math.min(x, toX) - 24 : (x + toX) / 2
    parts.push(`C${across(mid)} ${down(y)} ${across(mid)} ${down(toY)} ${across(toX)} ${down(toY)}`)
    marks.push({ x: mid, y: (y + toY) / 2 })
    x = toX
    y = toY
  }
  for (const stop of stops) {
    curve(stop.start, stop.middle)
    parts.push(`H${across(stop.end)}`)
    x = stop.end
  }
  curve(to.start, to.middle)
  return {
    key: edge.key,
    from: edge.from,
    to: edge.to,
    d: parts.join(' '),
    label: edge.label ?? '',
    x: across(marks[0]?.x ?? 0),
    y: down(marks[0]?.y ?? 0),
    ends: [
      { key: `${edge.from}:out`, x: across(first), y: down(from.middle) },
      { key: `${edge.to}:in`, x: across(to.start), y: down(to.middle) }
    ],
    severity: edge.severity ?? null,
    step: edge.step ?? null,
    dashed: Boolean(edge.dashed)
  }
}

export const routeEdges = (canvas: HTMLElement, edges: MapEdge[]): MapPath[] => {
  const rtl = isRtl(canvas)
  const width = canvas.offsetWidth
  const origin = originOf(canvas)
  const boxes = new Map<string, Box>()
  canvas.querySelectorAll<HTMLElement>('[data-map-id]').forEach((el) => {
    boxes.set(el.dataset['mapId'] ?? '', boxOf(el, origin, width, rtl))
  })
  const across = (x: number): number => Math.round((rtl ? width - x : x) * 10) / 10
  const down = (y: number): number => Math.round(y * 10) / 10

  const draw: Draw = { across, down }
  return edges.flatMap((edge) => {
    const from = boxes.get(edge.from)
    const to = boxes.get(edge.to)
    if (!from || !to) return []
    const stops = edge.lanes.flatMap((id) => boxes.get(id) ?? []).sort((a, b) => a.start - b.start)
    return [routeOne(edge, from, to, stops, draw)]
  })
}

export interface MapExtent {
  x: number
  y: number
  width: number
  height: number
  shiftX: number
  shiftY: number
}

export const extentOf = (canvas: HTMLElement, held: MapExtent | null): MapExtent => {
  const origin = originOf(canvas)
  const width = canvas.offsetWidth
  let left = 0
  let top = 0
  let right = width
  let bottom = canvas.offsetHeight
  canvas.querySelectorAll<HTMLElement>('[data-map-id]').forEach((el) => {
    if (!el.style.translate) return
    const rect = el.getBoundingClientRect()
    left = Math.min(left, Math.floor((rect.left - origin.left) / origin.scale))
    top = Math.min(top, Math.floor((rect.top - origin.top) / origin.scale))
    right = Math.max(right, Math.ceil((rect.right - origin.left) / origin.scale))
    bottom = Math.max(bottom, Math.ceil((rect.bottom - origin.top) / origin.scale))
  })
  const rtl = isRtl(canvas)
  const shiftX = held ? held.shiftX : rtl ? right - width : -left
  const shiftY = held ? held.shiftY : -top
  if (rtl) right = width + shiftX
  else left = -shiftX
  return {
    x: left,
    y: -shiftY,
    width: right - left,
    height: bottom + shiftY,
    shiftX,
    shiftY
  }
}

export interface MapBox {
  id: string
  x: number
  y: number
  width: number
  height: number
  frame: boolean
}

const MAP_ENTRY =
  '[data-map-id][data-slot="flow-diagram-node"], [data-map-id][data-slot="flow-diagram-frame"]'

const mapBoxFrom = (el: HTMLElement, origin: Origin): MapBox => {
  const rect = el.getBoundingClientRect()
  return {
    id: el.dataset['mapId'] ?? '',
    x: (rect.left - origin.left) / origin.scale,
    y: (rect.top - origin.top) / origin.scale,
    width: rect.width / origin.scale,
    height: rect.height / origin.scale,
    frame: el.dataset['slot'] === 'flow-diagram-frame'
  }
}

export const mapBoxesOf = (canvas: HTMLElement): MapBox[] => {
  const origin = originOf(canvas)
  return Array.from(canvas.querySelectorAll<HTMLElement>(MAP_ENTRY), (el) =>
    mapBoxFrom(el, origin)
  ).filter((box) => box.width > 0 && box.height > 0)
}

export const mapBoxOf = (canvas: HTMLElement, id: string): MapBox | null => {
  const el = Array.from(canvas.querySelectorAll<HTMLElement>(MAP_ENTRY)).find(
    (entry) => entry.dataset['mapId'] === id
  )
  return el ? mapBoxFrom(el, originOf(canvas)) : null
}
