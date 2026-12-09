import type { NetworkMapCity, NetworkMapView } from './cities'
import { NETWORK_MAP_LAND_ROWS } from './land'

export type LonLat = readonly [longitude: number, latitude: number]

export interface Projected {
  x: number
  y: number
  depth: number
}

export type Projector = (longitude: number, latitude: number, lift?: number) => Projected | null

export interface Projection {
  project: Projector
  radius: number
  spacing: number
  cx: number
  cy: number
}

export interface Frame {
  width: number
  height: number
  scale: number
  offsetX: number
  offsetY: number
  anchorX: number
  anchorY: number
}

const RAD = Math.PI / 180
const ROW_STEP = 1.6
const FIRST_LATITUDE = -58
const MAP_SPAN_LONGITUDE = 360
const MAP_SPAN_LATITUDE = 140

interface LandRun {
  latitude: number
  from: number
  to: number
}

function landRuns(): LandRun[] {
  const runs: LandRun[] = []
  NETWORK_MAP_LAND_ROWS.split(';').forEach((row, index) => {
    if (!row) return
    const latitude = FIRST_LATITUDE + index * ROW_STEP
    const step = ROW_STEP / Math.max(Math.cos(latitude * RAD), 0.2)
    for (const run of row.split(',')) {
      const [start = 0, length = 0] = run.split('.').map((part) => parseInt(part, 36))
      runs.push({ latitude, from: -180 + start * step, to: -180 + (start + length) * step })
    }
  })
  return runs
}

const cache: { sphere?: LonLat[]; flat?: LonLat[] } = {}

export function landDots(flat: boolean): LonLat[] {
  const key = flat ? 'flat' : 'sphere'
  const known = cache[key]
  if (known) return known
  const dots: LonLat[] = []
  for (const run of landRuns()) {
    const step = flat ? ROW_STEP : ROW_STEP / Math.max(Math.cos(run.latitude * RAD), 0.2)
    const first = flat ? Math.ceil(run.from / step) * step : run.from
    for (let longitude = first; longitude < run.to; longitude += step) {
      dots.push([longitude, run.latitude])
    }
  }
  cache[key] = dots
  return dots
}

function park(size: number, room: number, anchor: number, offset: number) {
  return (room - size) * anchor + size / 2 + offset * size
}

export function globeProjector(view: NetworkMapView, frame: Frame): Projection {
  const diameter = Math.min(frame.width, frame.height) * frame.scale
  const radius = (diameter / 2) * view.zoom
  const cx = park(diameter, frame.width, frame.anchorX, frame.offsetX)
  const cy = park(diameter, frame.height, frame.anchorY, frame.offsetY)
  const center = view.longitude * RAD
  const tilt = view.latitude * RAD
  const cosTilt = Math.cos(tilt)
  const sinTilt = Math.sin(tilt)
  const project: Projector = (longitude, latitude, lift = 1) => {
    const phi = latitude * RAD
    const delta = longitude * RAD - center
    const x = Math.cos(phi) * Math.sin(delta)
    const y = Math.sin(phi)
    const z = Math.cos(phi) * Math.cos(delta)
    const y2 = y * cosTilt - z * sinTilt
    const z2 = y * sinTilt + z * cosTilt
    if (z2 <= 0 && Math.hypot(x, y2) * lift <= 1) return null
    return { x: cx + radius * lift * x, y: cy - radius * lift * y2, depth: Math.max(z2, 0) }
  }
  return { project, radius, spacing: radius * ROW_STEP * RAD, cx, cy }
}

const wrap = (degrees: number) => ((((degrees + 180) % 360) + 360) % 360) - 180

export function mapProjector(view: NetworkMapView, frame: Frame): Projection {
  const fit =
    Math.min(frame.width / MAP_SPAN_LONGITUDE, frame.height / MAP_SPAN_LATITUDE) * frame.scale
  const cx = park(fit * MAP_SPAN_LONGITUDE, frame.width, frame.anchorX, frame.offsetX)
  const cy = park(fit * MAP_SPAN_LATITUDE, frame.height, frame.anchorY, frame.offsetY)
  const perDegree = fit * view.zoom
  const project: Projector = (longitude, latitude) => ({
    x: cx + wrap(longitude - view.longitude) * perDegree,
    y: cy - (latitude - view.latitude) * perDegree,
    depth: 1
  })
  return { project, radius: perDegree * 60, spacing: perDegree * ROW_STEP, cx, cy }
}

function unit(city: NetworkMapCity): [number, number, number] {
  const phi = city.latitude * RAD
  const lambda = city.longitude * RAD
  return [Math.cos(phi) * Math.cos(lambda), Math.cos(phi) * Math.sin(lambda), Math.sin(phi)]
}

export function greatCircle(from: NetworkMapCity, to: NetworkMapCity, steps: number): LonLat[] {
  const a = unit(from)
  const b = unit(to)
  const dot = Math.min(1, Math.max(-1, a[0] * b[0] + a[1] * b[1] + a[2] * b[2]))
  const omega = Math.acos(dot)
  const points: LonLat[] = []
  for (let i = 0; i <= steps; i += 1) {
    const t = i / steps
    const wa = omega ? Math.sin((1 - t) * omega) / Math.sin(omega) : 1 - t
    const wb = omega ? Math.sin(t * omega) / Math.sin(omega) : t
    const x = wa * a[0] + wb * b[0]
    const y = wa * a[1] + wb * b[1]
    const z = wa * a[2] + wb * b[2]
    points.push([Math.atan2(y, x) / RAD, Math.atan2(z, Math.hypot(x, y)) / RAD])
  }
  return points
}

export function arcDistance(from: NetworkMapCity, to: NetworkMapCity): number {
  const dLon = (to.longitude - from.longitude) * RAD
  const p1 = from.latitude * RAD
  const p2 = to.latitude * RAD
  const h = Math.sin((p2 - p1) / 2) ** 2 + Math.cos(p1) * Math.cos(p2) * Math.sin(dLon / 2) ** 2
  return 2 * Math.asin(Math.min(1, Math.sqrt(h)))
}

export function routePairs(
  cities: readonly NetworkMapCity[],
  neighbours: number
): [NetworkMapCity, NetworkMapCity][] {
  const hubs = cities.filter((city) => city.tier !== 'city')
  const seen = new Set<string>()
  const pairs: [NetworkMapCity, NetworkMapCity][] = []
  for (const from of hubs) {
    const nearest = hubs
      .filter((to) => to !== from)
      .sort((a, b) => arcDistance(from, a) - arcDistance(from, b))
      .slice(0, neighbours)
    for (const to of nearest) {
      const key = [from.name, to.name].sort().join('|')
      if (seen.has(key)) continue
      seen.add(key)
      pairs.push([from, to])
    }
  }
  return pairs
}
