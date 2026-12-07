import type { UseTranslateReturn } from '../../../../composables/use-translate'
import type { FlowDiagramEdgeData, FlowDiagramNodeData } from '../../../data/flow-diagram/types'
import { SAMPLE_WORKLOAD } from './sample-values'

type Translate = UseTranslateReturn['t']

export interface WorkloadTopology {
  nodes: FlowDiagramNodeData[]
  edges: FlowDiagramEdgeData[]
  steps: string[][]
}

const BINDINGS = ['application', 'firewall']

function domainNodes(t: Translate, domains: string[], grouped: boolean): FlowDiagramNodeData[] {
  const node = (title: string): FlowDiagramNodeData => ({
    id: title,
    eyebrow: t(grouped ? 'consoleMockup.domains' : 'consoleMockup.domain'),
    icon: 'az az-domains',
    title,
    status: grouped
      ? t('consoleMockup.domainCount', { count: domains.length })
      : t('consoleMockup.public'),
    severity: 'info'
  })
  return grouped ? [node(domains[0])] : domains.map(node)
}

function bindingNodes(t: Translate): FlowDiagramNodeData[] {
  const node = (id: string, icon: string, title: string): FlowDiagramNodeData => ({
    id,
    eyebrow: t(id === 'firewall' ? 'consoleMockup.firewall' : 'consoleMockup.application'),
    icon,
    title,
    status: t('consoleMockup.active'),
    severity: 'success'
  })
  return [
    node('application', 'az az-applications', 'storefront'),
    node('firewall', 'az az-firewall', 'edge-rules')
  ]
}

export function workloadTopology(
  t: Translate,
  domains: string[],
  grouped: boolean
): WorkloadTopology {
  const sources = domainNodes(t, domains, grouped)
  const workload: FlowDiagramNodeData = {
    id: 'workload',
    eyebrow: t('consoleMockup.workload'),
    icon: 'az az-workloads',
    title: SAMPLE_WORKLOAD,
    status: t('consoleMockup.live'),
    severity: 'success'
  }
  return {
    nodes: [...sources, workload, ...bindingNodes(t)],
    edges: [
      ...sources.map((domain) => ({ from: domain.id, to: 'workload' })),
      ...BINDINGS.map((to) => ({ from: 'workload', to }))
    ],
    steps: [domains, [...domains, 'workload'], [...domains, 'workload', ...BINDINGS]]
  }
}
