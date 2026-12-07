import type { UseTranslateReturn } from '../../../../composables/use-translate'
import type { FlowDiagramEdgeData, FlowDiagramNodeData } from '../../../data/flow-diagram/types'

export const WORKLOAD_OVERVIEW_TABS = [
  { value: 'overview', label: 'Overview' },
  { value: 'deployments', label: 'Deployments' },
  { value: 'settings', label: 'Settings' }
]

export const WORKLOAD_OVERVIEW_FACTS = {
  domain: 'w1082318.azion.run',
  id: '1082318',
  created: 'Jul 13 by Jordan Avery',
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

export const WORKLOAD_OVERVIEW_SELECTED_ENVIRONMENT = 'Production'

export const WORKLOAD_OVERVIEW_ENVIRONMENTS = [
  {
    name: 'Production',
    tag: 'Last used',
    selected: true,
    description: 'Live traffic. One version serves the domain, and deploying replaces it.'
  },
  {
    name: 'Preview',
    tag: '',
    selected: false,
    description:
      'Every other branch. Each version keeps its own URL, so a build can be read before it is live.'
  }
]
