import type { SpherePoint } from './globe-points'

export interface GlobeProjectorOptions {
  lambdaCenter: number
  tilt: number
  roll: number
  radius: number
  cx: number
  cy: number
}

export interface GlobeProjection {
  x: number
  y: number
  depth: number
}

export function createProjector(options: GlobeProjectorOptions): {
  project: (point: SpherePoint) => boolean
  projected: GlobeProjection
} {
  const { lambdaCenter, radius, cx, cy } = options
  const cosTilt = Math.cos(options.tilt)
  const sinTilt = Math.sin(options.tilt)
  const cosRoll = Math.cos(options.roll)
  const sinRoll = Math.sin(options.roll)
  const projected: GlobeProjection = { x: 0, y: 0, depth: 0 }
  const project = (point: SpherePoint): boolean => {
    const delta = point.lambda - lambdaCenter
    const x = point.cosPhi * Math.sin(delta)
    const y = point.sinPhi
    const z = point.cosPhi * Math.cos(delta)
    const y2 = y * cosTilt - z * sinTilt
    const z2 = y * sinTilt + z * cosTilt
    if (z2 <= 0) return false
    projected.x = cx + radius * (x * cosRoll + y2 * sinRoll)
    projected.y = cy - radius * (-x * sinRoll + y2 * cosRoll)
    projected.depth = z2
    return true
  }
  return { project, projected }
}
