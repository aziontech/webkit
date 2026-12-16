import type { PanelLimits } from './measure'
import {
  type CssDeclarations,
  MAX_HEIGHT_VARIABLE,
  MAX_WIDTH_VARIABLE,
  type PhysicalPlacement,
  type PlacementGeometry,
  placementDeclarations,
  popupOrigin
} from './placement-css'
import { positionTryName } from './try-rules'

export interface NativeStyleInput {
  /** Placements to try, the preferred one first. */
  candidates: PhysicalPlacement[]
  geometry: PlacementGeometry
  /** The dashed name the trigger carries as its anchor-name. */
  anchorName: string
  /** Where the panel landed, once measured. */
  measured: PhysicalPlacement | null
  /** The panel's own size limits, once read. */
  limits: PanelLimits | null
  /** Lock the panel width to the trigger width. */
  matchTriggerWidth: boolean
  /** Free space beside the anchor for a placement, read when the panel opened; orders the capped last resorts. */
  space: ((placement: PhysicalPlacement) => number) | null
}

const camel = (property: string): string =>
  property.replace(/-([a-z])/g, (_, letter: string) => letter.toUpperCase())

function toStyle(declarations: CssDeclarations): Record<string, string> {
  const style: Record<string, string> = {}
  for (const [property, value] of Object.entries(declarations)) style[camel(property)] = value
  return style
}

export function nativePanelStyle(input: NativeStyleInput): Record<string, string> {
  const [first, ...rest] = input.candidates
  if (!first) return {}
  const style: Record<string, string> = {
    position: 'fixed',
    positionAnchor: input.anchorName,
    ...toStyle(placementDeclarations(first, input.geometry)),
    '--popup-origin': popupOrigin(input.measured ?? first)
  }
  const fallbacks = rest.map((item) => positionTryName(placementDeclarations(item, input.geometry)))
  if (input.limits) {
    style[MAX_HEIGHT_VARIABLE] = input.limits.maxHeight
    style[MAX_WIDTH_VARIABLE] = input.limits.maxWidth
    const space = input.space
    const lastResorts = space
      ? [...input.candidates].sort((a, b) => space(b) - space(a))
      : input.candidates
    for (const item of lastResorts) {
      fallbacks.push(positionTryName(placementDeclarations(item, input.geometry, true)))
    }
  }
  if (fallbacks.length) style['positionTryFallbacks'] = fallbacks.join(', ')
  if (input.matchTriggerWidth) style['width'] = 'anchor-size(width)'
  return style
}
