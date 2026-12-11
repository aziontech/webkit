import type { FlowDiagramEdgeData, FlowDiagramNodeData } from '@aziontech/ui/flow-diagram-root'

import type { TopologyTarget } from '../blocks/resource-detail.use-topology-staging'
import type { ProductionStep } from '../blocks/resource-detail-production-progress-tag.vue'
import type { Workload } from './workloads'

const FIREWALLS = [
  'storefront-protection',
  'api-hardening',
  'partner-gateway',
  'production-firewall',
  'rate-limit-strict'
]

const ERROR_PAGES = ['Branded 404', 'Maintenance window', 'Server error', 'Rate limited']

export const generatedDomain = (workload: Workload) =>
  `${workload.name.replace(/[^a-z0-9-]/g, '')}-k3p9qa.azion.app`

const options = (values: string[]) => values.map((value) => ({ value, label: value }))

export function workloadTargets(workload: Workload): Record<string, TopologyTarget> {
  return {
    firewall: {
      kind: 'Firewall',
      icon: 'az az-shield',
      options: options(FIREWALLS),
      unbound: 'Requests reach the application without inspection.',
      bound: 'Inspects every request before it reaches the application.',
      fields: [
        { label: 'Rules', value: '12' },
        { label: 'Mode', value: 'Blocking' }
      ]
    },
    errorPage: {
      kind: 'Custom Page',
      icon: 'az az-file',
      options: options(ERROR_PAGES),
      unbound: 'Errors answer with the default page.'
    },
    origin: {
      kind: 'Connector',
      icon: 'az az-link',
      options: options([
        workload.origin,
        ...['origin.example.com', 'failover.example.com'].filter((host) => host !== workload.origin)
      ]),
      removable: false,
      bound: 'Where requests go when they miss the cache. It can be re-pointed but not removed.',
      fields: [
        { label: 'Type', value: 'Single origin' },
        { label: 'Protocol', value: 'HTTPS' },
        { label: 'Region', value: workload.region }
      ]
    }
  }
}

export function workloadBound(workload: Workload): Record<string, string> {
  return { firewall: workload.firewall, errorPage: workload.errorPage, origin: workload.origin }
}

export function workloadNodes(workload: Workload): Record<string, FlowDiagramNodeData> {
  const generated = generatedDomain(workload)
  const count = workload.domains.length + 1
  const live = workload.status === 'Live'
  return {
    domains: {
      id: 'domains',
      eyebrow: 'Domains',
      icon: 'az az-globe',
      title: generated,
      status: `${count} ${count === 1 ? 'domain' : 'domains'}`,
      severity: 'neutral',
      fields: [
        { label: 'Azion domain', value: generated, copyable: true, href: `https://${generated}` },
        ...workload.domains.map((value) => ({
          label: 'Custom domain',
          value,
          copyable: true,
          href: `https://${value}`
        }))
      ]
    },
    workload: {
      id: 'workload',
      eyebrow: 'Workload',
      icon: 'az az-workloads',
      title: workload.name,
      status: live ? 'Live' : 'Inactive',
      severity: live ? 'success' : 'neutral',
      metrics: [
        { label: 'Owner', value: workload.owner },
        { label: 'Deployed', value: workload.lastDeployment }
      ],
      fields: [
        { label: 'ID', value: workload.id, copyable: true },
        { label: 'Environment', value: workload.environment }
      ]
    },
    application: {
      id: 'application',
      eyebrow: 'Application',
      icon: 'az az-box',
      title: workload.name,
      status: live ? 'Active' : 'Inactive',
      severity: live ? 'success' : 'neutral',
      metrics: [
        { label: 'Cache hit', value: workload.cacheHitRatio },
        { label: 'Rules', value: '8' }
      ],
      fields: [{ label: 'Functions', value: '2' }]
    }
  }
}

export const workloadEdges: FlowDiagramEdgeData[] = [
  { from: 'domains', to: 'workload' },
  { from: 'workload', to: 'firewall' },
  { from: 'firewall', to: 'application' },
  { from: 'firewall', to: 'errorPage' },
  { from: 'application', to: 'origin' }
]

export function workloadSteps(
  workload: Workload,
  active: (key: string) => boolean
): ProductionStep[] {
  const count = workload.domains.length
  return [
    {
      id: 'domain',
      icon: 'az az-globe',
      title: 'Add a custom domain',
      description:
        'Serve this workload on a domain of your own, with a free HTTPS certificate, instead of the generated hostname.',
      actionLabel: 'Add domain',
      done: count > 0,
      doneNote: `Serving ${workload.domains.join(', ')}.`
    },
    {
      id: 'firewall',
      icon: 'az az-shield',
      title: 'Enable firewall protection',
      description:
        'Bind a firewall so requests are inspected before they reach the application. Rate limiting, WAF rules, and network lists.',
      actionLabel: 'Bind Firewall',
      done: active('firewall')
    },
    {
      id: 'errorPage',
      icon: 'az az-file',
      title: 'Set custom error pages',
      description: "Answer 4xx and 5xx with your own page instead of Azion's default response.",
      actionLabel: 'Bind Custom Page',
      done: active('errorPage')
    }
  ]
}
