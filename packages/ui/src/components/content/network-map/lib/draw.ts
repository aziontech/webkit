import type { NetworkMapCity } from './cities'
import { arcDistance, greatCircle, landDots, type Projected, type Projection } from './geometry'
import { NETWORK_MAP_NODES } from './nodes'

export interface Paint extends Projection {
  context: CanvasRenderingContext2D
  flat: boolean
  time: number
  energy: number
  ink: string
  accent: string
  muted: string
  font: string
  opacity: number
}

export interface NetworkMapLabel {
  name: string
  x: number
  y: number
  width: number
  depth: number
}

const LABEL_GAP = 3
const LABEL_HALF_HEIGHT = 7

const dotSize = (paint: Paint) => Math.min(Math.max(paint.spacing * 0.42, 1), 2.6)

export function haloRadius(
  context: CanvasRenderingContext2D,
  radius: number,
  cx: number,
  cy: number
): number {
  const transform = context.getTransform()
  const width = context.canvas.width / (transform.a || 1)
  const height = context.canvas.height / (transform.d || 1)
  const room = Math.min(cx, cy, width - cx, height - cy)
  return Math.max(radius, Math.min(radius * 1.12, room))
}

export function drawSphere(paint: Paint) {
  if (paint.flat) return
  const { context, radius, cx, cy } = paint
  const halo = haloRadius(context, radius, cx, cy)
  const glow = context.createRadialGradient(cx, cy, radius * 0.7, cx, cy, halo)
  glow.addColorStop(0, 'transparent')
  glow.addColorStop(0.62, paint.accent)
  glow.addColorStop(1, 'transparent')
  context.globalAlpha = 0.07
  context.fillStyle = glow
  context.beginPath()
  context.arc(cx, cy, halo, 0, Math.PI * 2)
  context.fill()
  context.globalAlpha = 0.14
  context.strokeStyle = paint.ink
  context.lineWidth = 1
  context.beginPath()
  context.arc(cx, cy, radius, 0, Math.PI * 2)
  context.stroke()
}

function isUnderLabel(point: Projected, labels: readonly NetworkMapLabel[], dot: number) {
  const reach = dot / 2
  return labels.some(
    (label) =>
      Math.abs(point.y - label.y) < LABEL_HALF_HEIGHT + reach &&
      point.x > label.x - LABEL_GAP - reach &&
      point.x < label.x + label.width + LABEL_GAP + reach
  )
}

export function drawLand(paint: Paint, labels: readonly NetworkMapLabel[] = []) {
  const { context, project } = paint
  const dot = dotSize(paint)
  context.fillStyle = paint.ink
  for (const [longitude, latitude] of landDots(paint.flat)) {
    const point = project(longitude, latitude)
    if (!point || isUnderLabel(point, labels, dot)) continue
    context.globalAlpha = paint.flat
      ? paint.opacity
      : Math.min(1, paint.opacity * (0.5 + point.depth))
    context.fillRect(point.x - dot / 2, point.y - dot / 2, dot, dot)
  }
}

export function drawNodes(paint: Paint, labels: readonly NetworkMapLabel[] = []) {
  const { context, project } = paint
  const size = dotSize(paint) * 1.4
  context.fillStyle = paint.accent
  for (const [longitude, latitude] of NETWORK_MAP_NODES) {
    const point = project(longitude, latitude)
    if (!point || isUnderLabel(point, labels, size)) continue
    context.globalAlpha = paint.flat ? 0.55 : 0.25 + point.depth * 0.55
    context.fillRect(point.x - size / 2, point.y - size / 2, size, size)
  }
}

export function drawCities(paint: Paint, cities: readonly NetworkMapCity[]) {
  const { context, project } = paint
  const dot = dotSize(paint)
  context.fillStyle = paint.accent
  for (const city of cities) {
    const point = project(city.longitude, city.latitude)
    if (!point) continue
    const hub = city.tier !== 'city'
    if (hub) {
      const pulse = 0.5 + paint.energy * 0.5 * Math.sin(paint.time / 600 + city.longitude)
      context.globalAlpha = (0.12 + pulse * 0.22) * (paint.flat ? 1 : point.depth)
      context.beginPath()
      context.arc(point.x, point.y, dot * (3.5 + pulse * 2), 0, Math.PI * 2)
      context.fill()
    }
    context.globalAlpha = paint.flat ? 1 : 0.5 + point.depth * 0.5
    context.beginPath()
    context.arc(point.x, point.y, dot * (hub ? 1.7 : 1.1), 0, Math.PI * 2)
    context.fill()
  }
}

function routePath(paint: Paint, from: NetworkMapCity, to: NetworkMapCity) {
  const distance = arcDistance(from, to)
  const steps = Math.max(8, Math.round(distance * 24))
  const height = Math.min(0.04 + distance * 0.07, 0.16)
  return greatCircle(from, to, steps).map(([longitude, latitude], index) => {
    const bow = Math.sin((Math.PI * index) / steps)
    const point = paint.project(longitude, latitude, 1 + bow * height)
    if (point && paint.flat) point.y -= bow * Math.min(distance, 1.2) * paint.radius * 0.3
    return point
  })
}

function strokeRoute(paint: Paint, points: (Projected | null)[]) {
  const { context } = paint
  context.beginPath()
  let last: Projected | null = null
  for (const point of points) {
    if (point && last && Math.abs(point.x - last.x) < paint.radius) context.lineTo(point.x, point.y)
    else if (point) context.moveTo(point.x, point.y)
    last = point
  }
  context.stroke()
}

export function drawRoutes(paint: Paint, pairs: readonly [NetworkMapCity, NetworkMapCity][]) {
  const { context } = paint
  context.lineWidth = Math.max(0.75, dotSize(paint) * 0.6)
  pairs.forEach(([from, to], index) => {
    const points = routePath(paint, from, to)
    context.strokeStyle = paint.accent
    context.globalAlpha = 0.28
    strokeRoute(paint, points)
    if (paint.energy <= 0) return
    const t = (paint.time / 2600 + index * 0.37) % 1
    const packet = points[Math.round(t * (points.length - 1))]
    if (!packet) return
    context.globalAlpha = Math.sin(Math.PI * t) * paint.energy
    context.fillStyle = paint.accent
    context.beginPath()
    context.arc(packet.x, packet.y, dotSize(paint) * 1.5, 0, Math.PI * 2)
    context.fill()
  })
}

export function placeLabels(
  paint: Paint,
  cities: readonly NetworkMapCity[],
  width: number,
  height: number
): NetworkMapLabel[] {
  const { context } = paint
  context.font = paint.font
  const labels: NetworkMapLabel[] = []
  const ordered = [...cities].sort((a, b) => Number(a.tier === 'city') - Number(b.tier === 'city'))
  for (const city of ordered) {
    const point = paint.project(city.longitude, city.latitude)
    if (!point || point.depth < 0.35) continue
    const x = point.x + dotSize(paint) * 5
    const w = context.measureText(city.name).width
    if (x < 8 || x + w > width - 8 || point.y < 12 || point.y > height - 12) continue
    const overlaps = labels.some(
      (label) =>
        Math.abs(label.y - point.y) < 14 && x < label.x + label.width + 8 && label.x < x + w + 8
    )
    if (overlaps) continue
    labels.push({ name: city.name, x, y: point.y, width: w, depth: point.depth })
  }
  return labels
}

export function drawLabels(paint: Paint, labels: readonly NetworkMapLabel[]) {
  const { context } = paint
  context.font = paint.font
  context.textBaseline = 'middle'
  context.direction = 'ltr'
  context.textAlign = 'left'
  context.fillStyle = paint.muted
  for (const label of labels) {
    context.globalAlpha = paint.flat ? 0.9 : 0.4 + label.depth * 0.6
    context.fillText(label.name, label.x, label.y)
  }
}
