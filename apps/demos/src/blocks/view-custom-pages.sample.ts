import type { ViewCustomPagesRecord } from './view-custom-pages.vue'
import type {
  ViewCustomPagesConnectorOption,
  ViewCustomPagesFormValues
} from './view-custom-pages-custom-page-form.vue'

const referenceTime = Date.UTC(2026, 10, 10, 12)
const daysAgo = (days: number) => new Date(referenceTime - days * 86_400_000)

export const sampleCustomPages: ViewCustomPagesRecord[] = [
  {
    id: '30418',
    name: 'acme-store-errors',
    status: 'active',
    codes: ['404', '500', '502', '503', '504'],
    connector: 'site-assets',
    connectorId: '1742115',
    lastEditor: 'Jane Doe',
    modifiedAt: daysAgo(1)
  },
  {
    id: '30422',
    name: 'maintenance',
    status: 'active',
    codes: ['503'],
    connector: 'site-assets',
    connectorId: '1742115',
    lastEditor: 'Sam Lee',
    modifiedAt: daysAgo(6)
  },
  {
    id: '30435',
    name: 'docs-site-errors',
    status: 'active',
    codes: ['403', '404', '429'],
    connector: 'docs-site-origin',
    connectorId: '1742152',
    lastEditor: 'Priya Patel',
    modifiedAt: daysAgo(14)
  },
  {
    id: '30441',
    name: 'api-errors',
    status: 'inactive',
    codes: ['400', '401', '403', '404', '429', '500'],
    connector: 'api-gateway',
    connectorId: '1742131',
    lastEditor: 'Alex Morgan',
    modifiedAt: daysAgo(40)
  }
]

export const sampleConnectorOptions: ViewCustomPagesConnectorOption[] = [
  { id: '1742115', name: 'site-assets' },
  { id: '1742108', name: 'acme-store-origin' },
  { id: '1742131', name: 'api-gateway' },
  { id: '1742152', name: 'docs-site-origin' }
]

export const sampleCustomPage: ViewCustomPagesFormValues = {
  name: 'acme-store-errors',
  active: true,
  pages: [
    { code: '404', connector: '1742115', path: '/errors/404.html', ttl: 300, responseCode: null },
    { code: '500', connector: '1742115', path: '/errors/500.html', ttl: 0, responseCode: null },
    { code: '502', connector: '1742115', path: '/errors/5xx.html', ttl: 0, responseCode: 503 },
    { code: '503', connector: '1742115', path: '/errors/5xx.html', ttl: 0, responseCode: null },
    { code: '504', connector: '1742115', path: '/errors/5xx.html', ttl: 0, responseCode: 503 }
  ]
}
