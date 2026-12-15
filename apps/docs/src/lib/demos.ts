import index from '@aziontech/ui/catalog/demos.json'

export const DEMOS_BASE = '/demos'

export type DemoSurface = 'app' | 'site' | 'docs'

export const demoFlowAnchor = (name: string) => `flow-${name}`

export function demoSurface(flow: string): DemoSurface {
  const surface = index.routes.find((route) => route.flow === flow)?.surface
  return surface === 'site' || surface === 'docs' ? surface : 'app'
}
