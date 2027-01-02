import { GLOBE_LAND_ROWS } from './globe-land'
import { GLOBE_NODES } from './globe-nodes'

export interface SpherePoint {
  lambda: number
  cosPhi: number
  sinPhi: number
}

export interface GlobeHub extends SpherePoint {
  longitude: number
}

export const RAD = Math.PI / 180

const ROW_STEP = 1.6
const FIRST_LATITUDE = -58

const HUB_COORDINATES: ReadonlyArray<readonly [number, number]> = [
  [-46.63, -23.55],
  [-43.2, -22.9],
  [-47.88, -15.79],
  [-38.5, -12.97],
  [-34.88, -8.05],
  [-49.27, -25.43],
  [-51.23, -30.03],
  [-58.38, -34.6],
  [-70.66, -33.45],
  [-77.04, -12.05],
  [-74.07, 4.71],
  [-99.13, 19.43],
  [-80.19, 25.76],
  [-84.39, 33.75],
  [-87.63, 41.88],
  [-74.0, 40.71],
  [-77.04, 38.9],
  [-96.8, 32.78],
  [-118.24, 34.05],
  [-122.42, 37.77],
  [-122.33, 47.61],
  [-79.38, 43.65],
  [-73.57, 45.5],
  [-0.13, 51.51],
  [2.35, 48.86],
  [8.68, 50.11],
  [4.9, 52.37],
  [-3.7, 40.42],
  [-9.14, 38.72],
  [12.5, 41.9],
  [18.07, 59.33],
  [21.01, 52.23],
  [139.69, 35.69],
  [103.82, 1.35],
  [151.21, -33.87],
  [72.88, 19.08],
  [55.27, 25.2],
  [28.05, -26.2],
  [-66.9, 10.48],
  [-56.16, -34.9]
]

const toSpherePoint = (lambda: number, phi: number): SpherePoint => ({
  lambda,
  cosPhi: Math.cos(phi),
  sinPhi: Math.sin(phi)
})

let cachedLand: SpherePoint[] | null = null
let cachedNodes: SpherePoint[] | null = null
let cachedHubs: GlobeHub[] | null = null

export function landDots(): SpherePoint[] {
  if (cachedLand) return cachedLand
  const dots: SpherePoint[] = []
  GLOBE_LAND_ROWS.split(';').forEach((row, index) => {
    if (!row) return
    const phi = (FIRST_LATITUDE + index * ROW_STEP) * RAD
    const step = ROW_STEP / Math.max(Math.cos(phi), 0.2)
    for (const run of row.split(',')) {
      const [start = 0, length = 0] = run.split('.').map((part) => parseInt(part, 36))
      for (let k = start; k < start + length; k += 1) {
        dots.push(toSpherePoint((-180 + k * step) * RAD, phi))
      }
    }
  })
  cachedLand = dots
  return dots
}

export function nodeDots(): SpherePoint[] {
  if (cachedNodes) return cachedNodes
  cachedNodes = GLOBE_NODES.map(([longitude, latitude]) =>
    toSpherePoint(longitude * RAD, latitude * RAD)
  )
  return cachedNodes
}

export function hubDots(): GlobeHub[] {
  if (cachedHubs) return cachedHubs
  cachedHubs = HUB_COORDINATES.map(([longitude, latitude]) => ({
    ...toSpherePoint(longitude * RAD, latitude * RAD),
    longitude
  }))
  return cachedHubs
}
