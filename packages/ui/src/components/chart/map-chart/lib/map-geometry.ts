import { NETWORK_MAP_REGIONS } from '../../../content/network-map/network-map-data'
import {
  colorToken,
  formatBytes,
  formatCompact,
  formatPercent,
  isFiniteNumber,
  maxOf,
  minOf
} from '../../lib'
import type { MapChartPoint, MapChartRegion, MapChartView } from '../types'

const X0 = 741
const KX = 4.83
const Y0 = 605
const RY = 276.7
const CELL = /M(\d+) (\d+)h(\d+)/g

export const BINS = 5
const MIN_RADIUS = 8
const RADIUS_SPAN = 24

export interface MapBox {
  x: number
  y: number
  width: number
  height: number
}

interface MapFrame {
  left: number
  right: number
  top: number
  bottom: number
}

const EVERYWHERE: MapFrame = {
  left: -Infinity,
  right: Infinity,
  top: -Infinity,
  bottom: Infinity
}

export interface MapItem<R, P> {
  kind: 'region' | 'point'
  id: string
  name: string
  value: number
  anchor: [number, number] | null
  radius?: number
  region?: R
  point?: P
}

function project(lat: number, lon: number): [number, number] {
  const clamped = (Math.max(-80, Math.min(84, lat)) * Math.PI) / 180
  return [X0 + KX * lon, Y0 - RY * Math.log(Math.tan(Math.PI / 4 + clamped / 2))]
}

function parseBox(region: string): MapBox {
  const [x, y, width, height] = region.split(' ').map(Number)
  return { x: x ?? 0, y: y ?? 0, width: width ?? 1590, height: height ?? 940 }
}

export const viewBoxOf = (view: MapChartView): MapBox =>
  parseBox(NETWORK_MAP_REGIONS[view] ?? NETWORK_MAP_REGIONS.world)

const WORD_FORMATS = { number: formatCompact, percent: formatPercent, bytes: formatBytes }

export const formatMapValue = (
  value: number,
  formatValue: (value: number) => string,
  format: keyof typeof WORD_FORMATS,
  locale: string
): string =>
  formatValue === formatCompact
    ? (WORD_FORMATS[format] ?? formatCompact)(value, locale)
    : formatValue(value)

function binOf(value: number, min: number, max: number): number {
  if (max <= min) return BINS - 1
  return Math.min(BINS - 1, Math.floor(((value - min) / (max - min)) * BINS))
}

export const binColor = (bin: number): string => `var(--chart-sequential-${bin + 3})`

function anchorOf(cells: string, frame: MapFrame = EVERYWHERE): [number, number] | null {
  let sumX = 0
  let sumY = 0
  let count = 0
  for (const match of cells.matchAll(CELL)) {
    const x = Math.max(Number(match[1]), frame.left)
    const width = Math.min(Number(match[1]) + Number(match[3]), frame.right) - x
    const y = Number(match[2]) + 2.5
    if (width <= 0 || y < frame.top || y > frame.bottom) continue
    sumX += (x + width / 2) * width
    sumY += y * width
    count += width
  }
  return count ? [sumX / count, sumY / count] : null
}

const largestOf = (points: readonly MapChartPoint[]): number =>
  maxOf(points.map((point) => point.value))

const bubbleRadius = (value: number, largest: number): number =>
  MIN_RADIUS + (largest > 0 ? RADIUS_SPAN * Math.sqrt(Math.max(0, value) / largest) : 0)

export function mapBubbles<P extends MapChartPoint>(points: readonly P[]) {
  const valued = points.filter((point) => isFiniteNumber(point.value))
  const largest = largestOf(valued)
  return valued
    .map((point) => {
      const [x, y] = project(point.lat, point.lon)
      return {
        id: point.id,
        x,
        y,
        r: bubbleRadius(point.value, largest),
        color: colorToken(point.color ?? 1),
        source: point
      }
    })
    .sort((a, b) => b.r - a.r)
}

export function mapItems<R extends MapChartRegion & { value: number }, P extends MapChartPoint>(
  shaded: readonly R[],
  points: readonly P[],
  cells: Readonly<Record<string, string>> | null,
  nameOf: (region: R) => string
): MapItem<R, P>[] {
  const regionItems = [...shaded]
    .sort((a, b) => b.value - a.value)
    .map<MapItem<R, P>>((region) => {
      const d = cells?.[region.id.toUpperCase()]
      return {
        kind: 'region',
        id: region.id,
        name: nameOf(region),
        value: region.value,
        anchor: d ? anchorOf(d) : null,
        region
      }
    })
  const valued = points.filter((point) => isFiniteNumber(point.value))
  const largest = largestOf(valued)
  const pointItems = valued
    .sort((a, b) => b.value - a.value)
    .map<MapItem<R, P>>((point) => ({
      kind: 'point',
      id: point.id,
      name: point.name,
      value: point.value,
      anchor: project(point.lat, point.lon),
      radius: bubbleRadius(point.value, largest),
      point
    }))
  return [...regionItems, ...pointItems]
}

export function stagePosition(
  item: MapItem<MapChartRegion, MapChartPoint>,
  cells: Readonly<Record<string, string>> | null,
  box: MapBox,
  width: number,
  height: number
): { x: number; y: number } | null {
  if (!item.anchor || !width || !height) return null
  const scale = Math.min(width / box.width, height / box.height)
  const left = box.x + (box.width - width / scale) / 2
  const top = box.y + (box.height - height / scale) / 2
  const frame = { left, top, right: left + width / scale, bottom: top + height / scale }
  const x = Math.min(Math.max(item.anchor[0], frame.left), frame.right)
  const y = Math.min(Math.max(item.anchor[1], frame.top), frame.bottom)
  const reach = item.radius ?? 0
  const framed = Math.max(Math.abs(item.anchor[0] - x), Math.abs(item.anchor[1] - y)) <= reach
  const shape = item.region && cells?.[item.region.id.toUpperCase()]
  const anchor = framed ? ([x, y] as const) : shape ? anchorOf(shape, frame) : null
  return anchor && { x: (anchor[0] - left) * scale, y: (anchor[1] - top) * scale }
}

export function valueDomain(values: number[]): { min: number; max: number } {
  return values.length
    ? { min: minOf(values, Infinity), max: maxOf(values, -Infinity) }
    : { min: 0, max: 0 }
}

export function mapShapes(
  shaded: readonly (MapChartRegion & { value: number })[],
  cells: Readonly<Record<string, string>> | null,
  domain: { min: number; max: number }
): { id: string; d: string; bin: number }[] {
  if (!cells) return []
  return shaded.flatMap((region) => {
    const d = cells[region.id.toUpperCase()]
    return d ? [{ id: region.id, d, bin: binOf(region.value, domain.min, domain.max) }] : []
  })
}

export function regionNamer(locale: string): (region: MapChartRegion) => string {
  let names: Intl.DisplayNames | null = null
  try {
    names = new Intl.DisplayNames([locale], { type: 'region' })
  } catch {
    names = null
  }
  return (region) => {
    if (region.name) return region.name
    try {
      return names?.of(region.id.toUpperCase()) ?? region.id
    } catch {
      return region.id
    }
  }
}

export function markId(target: EventTarget | null): string | null | undefined {
  const mark = target instanceof Element ? target.closest('[data-region], [data-point]') : null
  return mark?.getAttribute('data-region') ?? mark?.getAttribute('data-point')
}

export const sumOf = (items: readonly { value: number }[]): number =>
  items.reduce((sum, item) => sum + item.value, 0)
