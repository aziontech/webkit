import { existsSync, readFileSync } from 'node:fs'

import type { DemoFlowItem } from '../src/lib/types.ts'
import { AZION_UI, packageContent } from './paths.ts'

type DemosCatalog = {
  routes: { surface: string; flow: string | null }[]
  flows: { name: string; title: string; guide?: object }[]
}

export function demoFlowItems(): DemoFlowItem[] {
  const file = packageContent(AZION_UI, 'catalog/demos.json')
  if (!existsSync(file)) return []
  const { routes, flows } = JSON.parse(readFileSync(file, 'utf8')) as DemosCatalog
  return flows.map(({ name, title, guide }) => ({
    name,
    title,
    surface: routes.find((route) => route.flow === name)?.surface ?? 'app',
    guide: Boolean(guide)
  }))
}

export const demoFlowPages = (): DemoFlowItem[] => demoFlowItems().filter((flow) => flow.guide)
