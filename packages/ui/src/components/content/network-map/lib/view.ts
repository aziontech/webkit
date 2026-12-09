import type { NetworkMapView } from './cities'

export const TURN_MS = 4200
export const MOVE_MS = 1600
const SETTLE_MS = 1200

const shortest = (start: number, end: number) =>
  start + ((((end - start + 540) % 360) + 360) % 360) - 180

export function entryView(goal: NetworkMapView, globe: boolean, duration: number): NetworkMapView {
  if (!globe || duration <= 0) return { ...goal }
  return { ...goal, longitude: goal.longitude - (TURN_MS / 1000 / duration) * 360 }
}

export function viewAt(
  from: NetworkMapView,
  goal: NetworkMapView,
  time: number,
  span: number
): NetworkMapView {
  const k = 1 - (1 - Math.min(1, time / span)) ** 3
  return {
    longitude: from.longitude + (shortest(from.longitude, goal.longitude) - from.longitude) * k,
    latitude: from.latitude + (goal.latitude - from.latitude) * k,
    zoom: from.zoom + (goal.zoom - from.zoom) * k
  }
}

export function energyAt(time: number, total: number) {
  return Math.max(0, Math.min(1, (total - time) / SETTLE_MS))
}
