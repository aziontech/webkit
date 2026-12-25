import catalog from '@aziontech/ui/catalog/demos.json'

import { demoPagePath } from './areas'

const DEMOS_BASE = '/demos'

export type DemoSurface = 'app' | 'site' | 'docs'

type DemoStep = { path: string; text: string }
type DemoState = { address: string; name: string; text: string }

export type DemoGuide = {
  purpose: string
  whenToUse: string[]
  whenNotToUse: string[]
  steps: DemoStep[]
  states: DemoState[]
  adapt: string[]
}

export type DemoFlow = {
  name: string
  title: string
  description: string
  routes: string[]
  items: { url: string; label: string }[]
  pages: string[]
  blocks: string[]
  fileCount?: number
  guide?: DemoGuide
}

type DemosCatalog = {
  routes: {
    path: string
    surface: string
    title: string
    url: string | null
    flow: string | null
    files: string[]
    blocks: { id: string }[]
  }[]
  flows: DemoFlow[]
}

const index: DemosCatalog = catalog

export const demoFlows = index.flows

export const demoFlowAnchor = (name: string) => `flow-${name}`

export const demoHref = (address: string) => `${DEMOS_BASE}${address}`

export const demoOpens = (flow: DemoFlow) => demoHref(flow.items[0]?.url ?? '')

export const demoMarkdown = (flow: string) => `${demoPagePath(flow)}.md`

export const findDemoFlow = (name: string) => index.flows.find((flow) => flow.name === name)

export function demoSurface(flow: string): DemoSurface {
  const surface = index.routes.find((route) => route.flow === flow)?.surface
  return surface === 'site' || surface === 'docs' ? surface : 'app'
}

export function demoSteps(flow: DemoFlow) {
  return (flow.guide?.steps ?? []).map((step) => {
    const route = index.routes.find((entry) => entry.path === step.path)
    const url = route?.url ?? null
    return {
      ...step,
      title:
        flow.items.find((item) => item.url === url)?.label ??
        route?.title.split(' - ')[0] ??
        step.path,
      href: url ? demoHref(url) : '',
      files: (route?.files ?? []).map((file) => file.replace('src/pages/', '')).reverse(),
      blocks: route?.blocks.map((block) => block.id) ?? []
    }
  })
}

const ESCAPES: Record<string, string> = { '&': '&amp;', '<': '&lt;', '>': '&gt;' }

export const inlineCode = (text: string) =>
  text.replace(/[&<>]/g, (mark) => ESCAPES[mark] ?? mark).replace(/`([^`]+)`/g, '<code>$1</code>')
