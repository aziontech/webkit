import type { PropertyFilterQuery } from '@aziontech/ui/property-filter'
import type { TraceSpan } from '@aziontech/ui/trace'

import type { QueryEntry, SavedQuery } from './view-events-explorer.event-query'
import type { InvestigationSession } from './view-events-explorer.use-investigation-sessions'
import type {
  EventsExplorerEvent,
  EventsExplorerField,
  EventsExplorerFieldCategory
} from './view-events-explorer.vue'

export const sampleNow = new Date(Date.UTC(2026, 10, 10, 14, 30))

export const sampleCategories: EventsExplorerFieldCategory[] = [
  { id: 'request', label: 'Request' },
  { id: 'response', label: 'Response' },
  { id: 'cache', label: 'Cache' },
  { id: 'performance', label: 'Performance' },
  { id: 'geolocation', label: 'Geolocation' },
  { id: 'client', label: 'Client' },
  { id: 'security', label: 'Security' },
  { id: 'identifiers', label: 'Identifiers' }
]

export const sampleFields: EventsExplorerField[] = [
  { id: 'time', label: 'Time', core: true, minWidth: 152, mono: true },
  { id: 'status', label: 'Status', core: true, align: 'end', minWidth: 72, mono: true },
  { id: 'remoteAddress', label: 'Remote address', category: 'client', minWidth: 168, mono: true },
  { id: 'requestMethod', label: 'Method', core: true, minWidth: 88, mono: true },
  { id: 'requestUri', label: 'Path', core: true, principal: true, minWidth: 200, mono: true },
  { id: 'host', label: 'Host', category: 'request', minWidth: 176, mono: true },
  {
    id: 'requestTime',
    label: 'Request time',
    category: 'performance',
    align: 'end',
    minWidth: 136,
    format: 'seconds'
  },
  { id: 'geolocCountryName', label: 'Country', category: 'geolocation', minWidth: 104 },
  { id: 'scheme', label: 'Scheme', category: 'request', minWidth: 96, mono: true },
  {
    id: 'bytesSent',
    label: 'Bytes sent',
    category: 'response',
    align: 'end',
    minWidth: 128,
    format: 'number'
  },
  {
    id: 'upstreamCacheStatus',
    label: 'Cache status',
    category: 'cache',
    minWidth: 136,
    mono: true
  },
  { id: 'httpUserAgent', label: 'User agent', category: 'client', minWidth: 200, mono: true },
  { id: 'wafBlock', label: 'WAF block', category: 'security', minWidth: 112, mono: true },
  { id: 'wafAttackFamily', label: 'WAF family', category: 'security', minWidth: 120, mono: true },
  { id: 'requestId', label: 'Request ID', category: 'identifiers', minWidth: 120, mono: true },
  {
    id: 'configurationId',
    label: 'Configuration ID',
    category: 'identifiers',
    minWidth: 152,
    mono: true
  }
]

interface EventTemplate {
  requestMethod: string
  requestUri: string
  status: number
  wafAttackFamily?: string
}

const minutesAgo = (minutes: number) => new Date(sampleNow.getTime() - minutes * 60 * 1000)

const hosts = [
  'example.com',
  'api.example.com',
  'staging.example.com',
  'legacy.example.com',
  'cdn.example.com'
]
const addresses = [
  '203.0.113.9',
  '198.51.100.12',
  '192.0.2.3',
  '2001:db8::8a2e:7334',
  '203.0.113.18',
  '192.0.2.21',
  '203.0.113.42'
]
const countries = ['United States', 'Brazil', 'Portugal', 'Germany', 'Chile']
const agents = [
  'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36',
  'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
  'curl/8.12.1',
  'Health-Check/1.0'
]
const cacheStatuses = ['HIT', 'MISS', 'BYPASS', 'EXPIRED']
const configurations = ['1766086951', '1766087120', '1766091304']

const eventTemplates: [EventTemplate, ...EventTemplate[]] = [
  { requestMethod: 'POST', requestUri: '/api/session', status: 403, wafAttackFamily: 'SQL' },
  { requestMethod: 'GET', requestUri: '/checkout/cart', status: 502 },
  { requestMethod: 'GET', requestUri: '/assets/app.js', status: 200 },
  { requestMethod: 'GET', requestUri: '/api/search?q=shoes', status: 429 },
  { requestMethod: 'POST', requestUri: '/api/orders', status: 201 },
  { requestMethod: 'GET', requestUri: '/assets/styles.css', status: 304 },
  { requestMethod: 'GET', requestUri: '/products', status: 200 },
  { requestMethod: 'GET', requestUri: '/reports/monthly.pdf', status: 504 }
]

const shareOf = (total: number) => (fraction: number) => Math.max(1, Math.round(total * fraction))

const leadSpans = (
  method: string,
  uri: string,
  total: number,
  cache: string,
  status: number
): TraceSpan[] => {
  const share = shareOf(total)
  const rules = share(0.04)
  return [
    {
      id: 'request',
      name: `${method} ${uri}`,
      service: 'Application',
      start: 0,
      duration: total,
      status: status >= 500 ? 'error' : undefined,
      attributes: { 'http.method': method, 'http.status_code': status }
    },
    {
      id: 'firewall',
      parentId: 'request',
      name: 'firewall rules',
      service: 'Firewall',
      start: 1,
      duration: rules
    },
    {
      id: 'cache',
      parentId: 'request',
      name: 'cache lookup',
      service: 'Cache',
      start: 1 + rules,
      duration: share(0.03),
      attributes: { 'cache.status': cache }
    }
  ]
}

const originMessage = (status: number) =>
  status === 504
    ? 'The origin did not answer before the timeout.'
    : status >= 500
      ? `The origin answered ${status} on every try.`
      : undefined

const originSpan = (
  after: number,
  originEnd: number,
  firstByte: number,
  total: number,
  status: number
): TraceSpan => {
  const failed = status >= 500
  const share = shareOf(total)
  return {
    id: 'origin',
    parentId: 'request',
    name: 'fetch origin',
    service: 'Network',
    start: after,
    duration: originEnd - after,
    status: failed ? 'error' : undefined,
    message: originMessage(status),
    events: failed
      ? [{ at: after + share(0.01), name: 'connection-open' }]
      : [
          { at: after + share(0.01), name: 'connection-open' },
          { at: firstByte, name: 'first-byte' }
        ]
  }
}

const retrySpans = (after: number, originEnd: number): TraceSpan[] => {
  const step = Math.floor((originEnd - after) / 3)
  return [0, 1, 2].map((attempt) => ({
    id: `attempt-${attempt + 1}`,
    parentId: 'origin',
    name: `try ${attempt + 1}`,
    service: 'Network',
    start: after + attempt * step + 1,
    duration: step - 2,
    status: 'error',
    attributes: { 'http.status_code': 502 }
  }))
}

const storeSpans = (firstByte: number, total: number): TraceSpan[] => [
  {
    id: 'store',
    parentId: 'request',
    name: 'store in cache',
    service: 'Cache',
    start: firstByte,
    duration: shareOf(total)(0.08)
  },
  {
    id: 'deliver',
    parentId: 'request',
    name: 'deliver',
    service: 'Network',
    start: firstByte,
    duration: total - firstByte - 1
  }
]

const requestSpans = (
  method: string,
  uri: string,
  total: number,
  cache: string,
  status: number
): TraceSpan[] => {
  const failed = status >= 500
  const share = shareOf(total)
  const spans = leadSpans(method, uri, total, cache, status)
  const after = 1 + share(0.04) + share(0.03)
  if (cache === 'HIT' && !failed) {
    spans.push({
      id: 'deliver',
      parentId: 'request',
      name: 'deliver',
      service: 'Network',
      start: after,
      duration: total - after - 1
    })
    return spans
  }
  const originEnd = failed ? total - share(0.02) : total - share(0.25)
  const firstByte = failed ? originEnd : after + share(0.3)
  spans.push(originSpan(after, originEnd, firstByte, total, status))
  if (status === 502) spans.push(...retrySpans(after, originEnd))
  if (!failed) spans.push(...storeSpans(firstByte, total))
  return spans
}

const sequence = (seed: number) => {
  let state = seed
  return (length: number) => {
    state = (state * 1103515245 + 12345) % 2147483648
    return state % length
  }
}

const eventCount = 8000
const seedWindowMinutes = 1436

const ageFraction = (u: number) => (4 - Math.sqrt(16 - 15 * u)) / 3

const calmTemplates = eventTemplates.filter((template) => template.status < 500)
const errorTemplates = eventTemplates.filter((template) => template.status >= 500)
const rotation = [...calmTemplates, ...calmTemplates, ...errorTemplates]

const seedEvents = (): EventsExplorerEvent[] => {
  const pick = sequence(20260814)
  return Array.from({ length: eventCount }, (_, index) => {
    const template = rotation[index % rotation.length] ?? eventTemplates[0]
    const progress = (index + pick(100) / 100) / eventCount
    const at = minutesAgo(0.2 + seedWindowMinutes * ageFraction(progress))
    return {
      id: `ev-${String(index + 1).padStart(3, '0')}`,
      at,
      status: template.status,
      remoteAddress: addresses[pick(addresses.length)],
      requestMethod: template.requestMethod,
      requestUri: template.requestUri,
      host: hosts[pick(hosts.length)],
      geolocCountryName: countries[pick(countries.length)],
      requestTime: (40 + pick(960)) / 1000,
      scheme: 'https',
      bytesSent: 512 + pick(180000),
      upstreamCacheStatus: cacheStatuses[pick(cacheStatuses.length)],
      httpUserAgent: agents[pick(agents.length)],
      wafBlock: template.wafAttackFamily ? '1' : '0',
      wafAttackFamily: template.wafAttackFamily,
      requestId: `${(pick(0xffffff) + 0x100000).toString(16)}-${(pick(0xffff) + 0x1000).toString(16)}`,
      configurationId: configurations[pick(configurations.length)]
    }
  }).map((event) => ({
    ...event,
    spans: requestSpans(
      event.requestMethod,
      event.requestUri,
      event.requestTime * 1000,
      String(event.upstreamCacheStatus),
      event.status
    )
  }))
}

export const sampleEvents: EventsExplorerEvent[] = seedEvents()

const sampleWorkloads = ['storefront', 'storefront', 'help-center']

export const sampleWorkloadFields: EventsExplorerField[] = [
  ...sampleFields,
  { id: 'workload', label: 'Workload', category: 'identifiers', minWidth: 144 }
]

export const sampleWorkloadEvents: EventsExplorerEvent[] = sampleEvents.map((event, index) => ({
  ...event,
  workload: sampleWorkloads[index % sampleWorkloads.length]
}))

export const sampleConsole = {
  title: 'storefront',
  description: 'Workload, Production',
  actionsLabel: 'Workload actions',
  actions: [{ value: 'logs', label: 'View logs', icon: 'az az-real-time-events' }],
  detailsLabel: 'Workload details',
  facts: [
    { label: 'Domains', value: 'www.example.com, shop.example.com' },
    { label: 'Last deployment', value: 'Today, 13:58' }
  ]
}

export const sampleQuery: PropertyFilterQuery = {
  tokens: [
    { propertyKey: 'status', operator: '>=', value: '500' },
    { propertyKey: 'host', operator: '=', value: 'api.example.com' }
  ],
  operation: 'and'
}

export const sampleRecentQueries = (): QueryEntry[] => [
  {
    text: 'status >= 500',
    query: { tokens: [{ propertyKey: 'status', operator: '>=', value: '500' }], operation: 'and' }
  },
  {
    text: 'wafBlock = 1 AND requestMethod = POST',
    query: {
      tokens: [
        { propertyKey: 'wafBlock', operator: '=', value: '1' },
        { propertyKey: 'requestMethod', operator: '=', value: 'POST' }
      ],
      operation: 'and'
    }
  }
]

export const sampleSavedQueries = (): SavedQuery[] => [
  {
    id: 'q1',
    name: 'Server errors',
    text: 'status >= 500',
    query: { tokens: [{ propertyKey: 'status', operator: '>=', value: '500' }], operation: 'and' }
  },
  {
    id: 'q2',
    name: 'Cache misses on the API',
    text: 'upstreamCacheStatus = MISS AND host = api.example.com',
    query: {
      tokens: [
        { propertyKey: 'upstreamCacheStatus', operator: '=', value: 'MISS' },
        { propertyKey: 'host', operator: '=', value: 'api.example.com' }
      ],
      operation: 'and'
    }
  }
]

export const sampleInvestigations: InvestigationSession[] = [
  { id: 's1', name: 'All traffic', filters: { period: ['15m'] }, search: '' },
  {
    id: 's2',
    name: 'API errors',
    filters: { period: ['6h'], status: [502, 504], host: ['api.example.com'] },
    search: ''
  },
  {
    id: 's3',
    name: 'Security blocks',
    filters: { period: ['1h'], wafBlock: ['1'] },
    search: ''
  }
]
