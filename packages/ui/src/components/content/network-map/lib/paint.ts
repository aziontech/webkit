import type { NetworkMapCity, NetworkMapView } from './cities'
import {
  drawCities,
  drawLabels,
  drawLand,
  drawNodes,
  drawRoutes,
  drawSphere,
  type Paint,
  placeLabels
} from './draw'
import { type Frame, globeProjector, mapProjector } from './geometry'

export interface NetworkMapSurface {
  context: CanvasRenderingContext2D
  box: HTMLElement
  canvas: HTMLCanvasElement
  width: number
  height: number
}

export interface NetworkMapScene {
  flat: boolean
  frame: Omit<Frame, 'width' | 'height'>
  opacity: number
  edges: boolean
  cities: readonly NetworkMapCity[]
  named: readonly NetworkMapCity[]
  pairs: readonly [NetworkMapCity, NetworkMapCity][]
}

function canvasColor(context: CanvasRenderingContext2D, color: string): string {
  context.fillStyle = 'transparent'
  context.fillStyle = color
  return String(context.fillStyle)
}

function painter(
  surface: NetworkMapSurface,
  scene: NetworkMapScene,
  view: NetworkMapView,
  motion: { time: number; energy: number }
): Paint {
  const frame = { ...scene.frame, width: surface.width, height: surface.height }
  const projection = scene.flat ? mapProjector(view, frame) : globeProjector(view, frame)
  const style = getComputedStyle(surface.box)
  return {
    ...projection,
    ...motion,
    context: surface.context,
    flat: scene.flat,
    ink: canvasColor(surface.context, style.color),
    accent: canvasColor(surface.context, getComputedStyle(surface.canvas).color),
    muted: canvasColor(
      surface.context,
      style.getPropertyValue('--text-muted').trim() || style.color
    ),
    font: `${style.fontWeight} ${style.fontSize} ${style.fontFamily}`,
    opacity: scene.opacity
  }
}

export function paintNetworkMap(
  surface: NetworkMapSurface,
  scene: NetworkMapScene,
  view: NetworkMapView,
  motion = { time: 0, energy: 0 }
) {
  const paint = painter(surface, scene, view, motion)
  paint.context.clearRect(0, 0, surface.width, surface.height)
  const labels = placeLabels(paint, scene.named, surface.width, surface.height)
  drawSphere(paint)
  drawLand(paint, labels)
  if (scene.edges) drawNodes(paint, labels)
  drawRoutes(paint, scene.pairs)
  drawCities(paint, scene.cities)
  drawLabels(paint, labels)
  paint.context.globalAlpha = 1
}
