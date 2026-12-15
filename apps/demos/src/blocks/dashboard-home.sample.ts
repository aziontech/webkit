import type { HomeDashboardMetrics, HomeDashboardResource } from './dashboard-home.vue'

export const sampleUserName = 'Alex'

export const sampleMetrics: HomeDashboardMetrics = {
  'data-transferred': { value: 842, delta: 12.4 },
  'requests-per-second': { value: 1240, delta: 3.8 },
  'bandwidth-saving': { value: 588, delta: 6.2 },
  'data-offload': { value: 70, delta: -1.5 }
}

const WORKLOAD_ICON = 'az az-workloads'
const APPLICATION_ICON = 'az az-applications'
const DOMAIN_ICON = 'az az-domains'

const marketingSite: HomeDashboardResource = {
  id: '4410203040',
  name: 'marketing-site',
  href: '/workloads/4410203040',
  typeLabel: 'Workload',
  icon: WORKLOAD_ICON
}

const docsSite: HomeDashboardResource = {
  id: '6630405070',
  name: 'docs-site',
  href: '/workloads/6630405070',
  typeLabel: 'Workload',
  icon: WORKLOAD_ICON
}

const blackFriday: HomeDashboardResource = {
  id: '5520304060',
  name: 'black-friday-2026',
  href: '/workloads/5520304060',
  typeLabel: 'Workload',
  icon: WORKLOAD_ICON
}

const resourceOne: HomeDashboardResource = {
  id: '1020655',
  name: 'resource-01',
  href: '/resources/1020655',
  typeLabel: 'Application',
  icon: APPLICATION_ICON
}

const appDomain: HomeDashboardResource = {
  id: 'domain-1020655',
  name: 'resource-01.example.com',
  href: '/resources/1020655',
  typeLabel: 'Domain',
  icon: DOMAIN_ICON
}

export const sampleWorkloads: HomeDashboardResource[] = [
  marketingSite,
  docsSite,
  blackFriday,
  {
    id: '2041778390',
    name: 'hello-world',
    href: '/workloads/2041778390',
    typeLabel: 'Workload',
    icon: WORKLOAD_ICON
  },
  {
    id: '1784552864',
    name: 'web-app',
    href: '/workloads/1784552864',
    typeLabel: 'Workload',
    icon: WORKLOAD_ICON
  }
]

export const sampleApplications: HomeDashboardResource[] = [
  resourceOne,
  {
    id: '1020828',
    name: 'resource-02',
    href: '/resources/1020828',
    typeLabel: 'Application',
    icon: APPLICATION_ICON
  },
  {
    id: '1021001',
    name: 'resource-03',
    href: '/resources/1021001',
    typeLabel: 'Application',
    icon: APPLICATION_ICON
  }
]

export const sampleDomains: HomeDashboardResource[] = [
  appDomain,
  ...[
    ['1020828', 'resource-02.example.com'],
    ['1021001', 'resource-03.example.com'],
    ['1021174', 'resource-04.example.com']
  ].map(([id, name]) => ({
    id: `domain-${id}`,
    name: name ?? '',
    href: `/resources/${id}`,
    typeLabel: 'Domain',
    icon: DOMAIN_ICON
  }))
]

export const sampleRecents: HomeDashboardResource[] = [
  resourceOne,
  appDomain,
  marketingSite,
  docsSite,
  blackFriday
]

export const sampleRegisteredDomains: string[] = ['example.com', 'example.org', 'example.net']

export type SummaryOperation = 'created' | 'edited' | 'deleted'

export type SummaryZoneStatus = 'active' | 'inactive'

export interface SummaryZone {
  id: string
  name: string
  domain: string
  status: SummaryZoneStatus
  author: string
  modifiedAt: string
}

export interface SummaryActivity {
  id: string
  date: string | Date
  operation: SummaryOperation
  type: string
  resource: string
  email: string
}

export interface SummaryTemplate {
  id: string
  name: string
  icon: string
  description: string
  vendor: string
  version: string
}

export const sampleSummaryRange = 'Jul 14, 2026, 6:56 PM – Jul 14, 2026, 7:56 PM UTC'

export const sampleSummaryZones: SummaryZone[] = [
  {
    id: '4410203040',
    name: 'example-com',
    domain: 'example.com',
    status: 'active',
    author: 'jane.doe@example.com',
    modifiedAt: '2026-07-18T09:12:00Z'
  },
  {
    id: '5520304060',
    name: 'acme-store',
    domain: 'store.example.com',
    status: 'active',
    author: 'john.smith@example.com',
    modifiedAt: '2026-07-20T08:30:00Z'
  }
]

export const sampleSummaryActivity: SummaryActivity[] = [
  {
    id: 'act-1',
    date: new Date(Date.UTC(2026, 6, 13, 13, 52)),
    operation: 'created',
    type: 'User login',
    resource: 'User login for Jane Doe',
    email: 'jane.doe@example.com'
  },
  {
    id: 'act-2',
    date: new Date(Date.UTC(2026, 5, 30, 18, 54)),
    operation: 'deleted',
    type: 'DNS zone',
    resource: 'DNS zone example.org',
    email: 'jane.doe@example.com'
  },
  {
    id: 'act-3',
    date: new Date(Date.UTC(2026, 5, 30, 18, 54)),
    operation: 'created',
    type: 'DNS zone',
    resource: 'DNS zone example.org',
    email: 'jane.doe@example.com'
  },
  {
    id: 'act-4',
    date: new Date(Date.UTC(2026, 5, 30, 18, 53)),
    operation: 'created',
    type: 'User login',
    resource: 'User login for Jane Doe',
    email: 'jane.doe@example.com'
  },
  {
    id: 'act-5',
    date: new Date(Date.UTC(2026, 5, 24, 1, 55)),
    operation: 'edited',
    type: 'Response rule',
    resource: 'Response rule Set storage origin for acme-store',
    email: 'jane.doe@example.com'
  }
]

export interface SummaryUsage {
  id: string
  label: string
  value: string
}

export const sampleSummaryUsage: SummaryUsage[] = [
  { id: 'dns-zones', label: 'DNS zones', value: '2' },
  { id: 'applications', label: 'Applications', value: '5' },
  { id: 'functions', label: 'Function invocations', value: '1.2M' }
]

export const sampleSummaryTemplates: [SummaryTemplate, ...SummaryTemplate[]] = [
  {
    id: 'jwt',
    name: 'JWT',
    icon: 'az az-key',
    description:
      'Streamline authentication by processing and validating JSON Web Tokens (JWTs) before a request reaches your origin.',
    vendor: 'Acme',
    version: '1.1.0'
  },
  {
    id: 'image-optimizer',
    name: 'Image optimizer',
    icon: 'az az-image',
    description: 'Resize, crop and convert images on request, and cache every variant.',
    vendor: 'Acme',
    version: '2.4.0'
  },
  {
    id: 'bot-detection',
    name: 'Bot detection',
    icon: 'az az-shield',
    description: 'Score each request and block automated traffic before it costs you capacity.',
    vendor: 'Acme',
    version: '0.9.2'
  }
]
