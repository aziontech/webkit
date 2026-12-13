import type { UseTranslateReturn } from '../../../../composables/use-translate'
import type { MessageKey } from '../../../../i18n/types'
import type { FlowDiagramEdgeData, FlowDiagramNodeData } from '../../../data/flow-diagram/types'

export const WORKLOAD_OVERVIEW_TABS: { value: string; label: MessageKey }[] = [
  { value: 'overview', label: 'consoleMockup.overview' },
  { value: 'deployments', label: 'consoleMockup.deployments' },
  { value: 'settings', label: 'consoleMockup.settings' }
]

export const WORKLOAD_OVERVIEW_FACTS = {
  domain: 'w1082318.azion.run',
  id: '1082318',
  createdAt: Date.UTC(2026, 6, 13),
  owner: 'JA'
}

export function workloadOverviewTopology(t: UseTranslateReturn['t']): {
  nodes: FlowDiagramNodeData[]
  edges: FlowDiagramEdgeData[]
} {
  const nodes: FlowDiagramNodeData[] = [
    {
      id: 'domains',
      eyebrow: t('consoleMockup.domains'),
      icon: 'az az-domains',
      title: WORKLOAD_OVERVIEW_FACTS.domain,
      status: t('consoleMockup.oneDomain'),
      severity: 'neutral'
    },
    {
      id: 'workload',
      eyebrow: t('consoleMockup.workload'),
      icon: 'az az-workloads',
      title: 'storefront-prod',
      href: '#',
      status: t('consoleMockup.live'),
      severity: 'success'
    },
    {
      id: 'firewall',
      eyebrow: t('consoleMockup.firewall'),
      icon: 'az az-firewall',
      bindable: true
    },
    {
      id: 'application',
      eyebrow: t('consoleMockup.application'),
      icon: 'az az-applications',
      title: 'storefront-prod',
      href: '#',
      status: t('consoleMockup.active'),
      severity: 'success'
    },
    {
      id: 'custom-page',
      eyebrow: t('consoleMockup.customPage'),
      icon: 'az az-custom-pages',
      bindable: true
    }
  ]
  const edges = [
    { from: 'domains', to: 'workload' },
    { from: 'workload', to: 'firewall' },
    { from: 'firewall', to: 'application' },
    { from: 'firewall', to: 'custom-page' }
  ]
  return { nodes, edges }
}

export const WORKLOAD_OVERVIEW_SELECTED_ENVIRONMENT = 'production'

export const WORKLOAD_OVERVIEW_ENVIRONMENTS: {
  value: string
  name: MessageKey
  tag: MessageKey | null
  description: MessageKey
}[] = [
  {
    value: 'production',
    name: 'consoleMockup.production',
    tag: 'consoleMockup.lastUsed',
    description: 'consoleMockup.productionEnvironmentDescription'
  },
  {
    value: 'preview',
    name: 'consoleMockup.preview',
    tag: null,
    description: 'consoleMockup.previewEnvironmentDescription'
  }
]
