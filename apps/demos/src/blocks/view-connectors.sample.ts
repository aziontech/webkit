import type { ViewConnectorsRecord } from './view-connectors.vue'
import type { ViewConnectorsFormValues } from './view-connectors-connector-form.vue'

const referenceTime = Date.UTC(2026, 10, 10, 12)
const hoursAgo = (hours: number) => new Date(referenceTime - hours * 3_600_000)

export const sampleConnectors: ViewConnectorsRecord[] = [
  {
    id: '1742108',
    name: 'acme-store-origin',
    type: 'http',
    status: 'active',
    target: 'origin.example.com',
    targets: ['origin.example.com', 'origin-2.example.com', '192.0.2.40'],
    lastEditor: 'Jane Doe',
    modifiedAt: hoursAgo(3)
  },
  {
    id: '1742115',
    name: 'site-assets',
    type: 'storage',
    status: 'active',
    target: 'site-assets',
    targets: ['site-assets'],
    lastEditor: 'Sam Lee',
    modifiedAt: hoursAgo(26)
  },
  {
    id: '1742131',
    name: 'api-gateway',
    type: 'http',
    status: 'active',
    target: 'api.example.com',
    targets: ['api.example.com', '198.51.100.24'],
    lastEditor: 'Priya Patel',
    modifiedAt: hoursAgo(52)
  },
  {
    id: '1742140',
    name: 'live-events',
    type: 'live_ingest',
    status: 'active',
    target: 'ingest.example.com',
    targets: ['ingest.example.com'],
    lastEditor: 'Alex Morgan',
    modifiedAt: hoursAgo(98)
  },
  {
    id: '1742152',
    name: 'docs-site-origin',
    type: 'http',
    status: 'inactive',
    target: 'docs.example.com',
    targets: ['docs.example.com'],
    lastEditor: 'John Smith',
    modifiedAt: hoursAgo(240)
  },
  {
    id: '1742167',
    name: 'staging-media',
    type: 'storage',
    status: 'inactive',
    target: 'staging-media',
    targets: ['staging-media'],
    lastEditor: 'Jane Doe',
    modifiedAt: hoursAgo(410)
  }
]

export const sampleBuckets = ['site-assets', 'staging-media', 'acme-store-images', 'backups']

export const sampleConnector: ViewConnectorsFormValues = {
  name: 'acme-store-origin',
  type: 'http',
  active: true,
  addresses: [
    { address: 'origin.example.com', port: 443, role: 'primary', weight: 3 },
    { address: 'origin-2.example.com', port: 443, role: 'primary', weight: 1 },
    { address: '192.0.2.40', port: 8443, role: 'backup', weight: 1 }
  ],
  bucket: '',
  prefix: '',
  endpoint: '',
  loadBalancer: true,
  balanceMethod: 'least_connections',
  maxRetries: 2,
  transport: 'force_https',
  hostHeader: 'origin.example.com',
  pathPrefix: '',
  connectionTimeout: 60,
  readTimeout: 120,
  followRedirects: false
}

export const sampleStorageConnector: ViewConnectorsFormValues = {
  ...sampleConnector,
  name: 'site-assets',
  type: 'storage',
  addresses: [],
  bucket: 'site-assets',
  prefix: '/public',
  loadBalancer: false,
  hostHeader: ''
}
