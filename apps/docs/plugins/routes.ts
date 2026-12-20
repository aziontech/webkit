import { AREA_ROUTES, demoPagePath } from '../src/lib/areas.ts'
import { FOUNDATION_SLUGS } from '../src/lib/foundations.ts'
import { PATTERN_REFERENCES, PATTERN_SLUGS } from '../src/lib/patterns.ts'
import { buildIndex } from './content.ts'
import { demoFlowPages } from './demo-flows.ts'

export const FRAME_SHELLS = ['/frame/example', '/frame/block'] as const

export function pageRoutes(): string[] {
  const { components, blocks } = buildIndex()
  return [
    '/',
    '/components',
    '/blocks',
    '/foundations',
    '/ai',
    ...AREA_ROUTES,
    ...demoFlowPages().map((flow) => demoPagePath(flow.name)),
    ...FOUNDATION_SLUGS.map((slug) => `/foundations/${slug}`),
    '/patterns',
    ...PATTERN_SLUGS.map((slug) => `/patterns/${slug}`),
    ...PATTERN_REFERENCES.map((reference) => reference.path),
    ...components.map((item) => `/components/${item.name}`),
    ...blocks.map((block) => `/blocks/${block.id}`),
    ...FRAME_SHELLS,
    '/404'
  ]
}
