import type { DashboardGridLayoutItem } from '@aziontech/ui/dashboard-grid'
import type { FilterMenuValue as EventFilterValue } from '@aziontech/ui/filter-menu'
import type { FilteringProperty, PropertyFilterQuery } from '@aziontech/ui/property-filter'
import { computed, reactive, readonly, type Ref, ref, watch } from 'vue'
import type { LocationQuery, LocationQueryRaw } from 'vue-router'

import { sampleAlerts, sampleOpenByLevel } from '../blocks/dashboard-alerts.sample'
import type {
  AlertsDashboardAlert,
  AlertsDashboardLevelCount
} from '../blocks/dashboard-alerts.vue'
import { sampleIncidents } from '../blocks/dashboard-health-score.sample'
import type { HealthScoreIncident } from '../blocks/dashboard-health-score.vue'
import { sampleAlerts as sampleServiceAlerts } from '../blocks/dashboard-service-monitoring.sample'
import { defaultPeriod } from '../blocks/view-events-explorer.event-log'
import {
  sampleEvents,
  sampleFields,
  sampleInvestigations
} from '../blocks/view-events-explorer.sample'
import { useInvestigationSessions } from '../blocks/view-events-explorer.use-investigation-sessions'
import type {
  EventsExplorerEvent,
  EventsExplorerField,
  EventsExplorerFilters
} from '../blocks/view-events-explorer.vue'
import { useMockRequest } from './mock-request'

export interface ShownPeriod<T extends string> {
  period: Ref<T>
  shown: Readonly<Ref<T>>
  loading: Readonly<Ref<boolean>>
  refresh: (done?: () => void) => void
}

export function useShownPeriod<T extends string>(initial: T): ShownPeriod<T> {
  const period = ref(initial) as Ref<T>
  const shown = ref(initial) as Ref<T>
  const { loading, run } = useMockRequest(600)
  const refresh = (done?: () => void) =>
    run(() => {
      shown.value = period.value
      done?.()
    })
  watch(period, () => refresh())
  return { period, shown: readonly(shown) as Readonly<Ref<T>>, loading, refresh }
}

export const trafficLayout = ref<DashboardGridLayoutItem[]>()

export const investigations = useInvestigationSessions({ sessions: sampleInvestigations })

const alertLevels = {
  Critical: { level: 'critical', rank: 5 },
  Warning: { level: 'medium', rank: 3 },
  Info: { level: 'info', rank: 1 }
} as const satisfies Record<string, Pick<AlertsDashboardAlert, 'level' | 'rank'>>

const levelOf = (name: string) =>
  Object.entries(alertLevels).find(([key]) => key === name)?.[1] ?? alertLevels.Info

const serviceAlerts: AlertsDashboardAlert[] = sampleServiceAlerts.map((alert) => ({
  id: alert.id,
  ...levelOf(alert.level),
  title: alert.title,
  entity: alert.service,
  opened: alert.openedAt,
  status: 'open'
}))

export const alertsNow = new Date(Date.UTC(2026, 10, 10, 12))

export const openAlerts: AlertsDashboardAlert[] = [...sampleAlerts, ...serviceAlerts].sort(
  (first, second) =>
    second.rank - first.rank || new Date(second.opened).getTime() - new Date(first.opened).getTime()
)

export const openByLevel: AlertsDashboardLevelCount[] = sampleOpenByLevel.map((entry) => ({
  ...entry,
  count: entry.count + serviceAlerts.filter((alert) => alert.level === entry.id).length
}))

export const alertQuery = (id: unknown): PropertyFilterQuery => {
  const alert = openAlerts.find((entry) => entry.id === id)
  return {
    tokens: alert
      ? [
          { propertyKey: 'title', operator: '=', value: alert.title },
          { propertyKey: 'entity', operator: '=', value: alert.entity }
        ]
      : [],
    operation: 'and'
  }
}

export const openIncidents: HealthScoreIncident[] = sampleIncidents.map((incident) => ({
  ...incident,
  href: `/real-time-events?incident=${incident.id}&period=24h`
}))

const incidentLabel = (incident: HealthScoreIncident) =>
  `${incident.name}: ${incident.cause.toLowerCase()}`

const incidentMessages: Record<string, string> = {
  'incident-03': 'Packet loss above 5% on the call media path',
  'incident-02': 'Round trip above 400 ms from travel networks',
  'incident-01': 'The origin took over 2 s to answer a file request'
}

const incidentHosts: Record<string, string> = {
  'incident-03': 'calls.example.com',
  'incident-02': 'app.example.com',
  'incident-01': 'files.example.com'
}

const incidentEventCount = 8
const incidentStep = 23 * 60 * 1000
const requests = sampleEvents.filter((event) => event.source === 'http')

const incidentEvents: EventsExplorerEvent[] = sampleIncidents.flatMap((incident, position) =>
  requests
    .slice(position * incidentEventCount, (position + 1) * incidentEventCount)
    .map((event, index) => ({
      ...event,
      id: `${incident.id}-${index + 1}`,
      at: new Date(new Date(incident.opened).getTime() + index * incidentStep),
      level: incident.band.severity === 'danger' ? 'Error' : 'Warning',
      message: incidentMessages[incident.id] ?? incidentLabel(incident),
      host: incidentHosts[incident.id],
      incident: incidentLabel(incident),
      spans: undefined
    }))
)

const recordedEvents: EventsExplorerEvent[] = [...sampleEvents, ...incidentEvents].sort(
  (first, second) => second.at.getTime() - first.at.getTime()
)

export const logFields: EventsExplorerField[] = [
  ...sampleFields,
  { id: 'workload', label: 'Workload', category: 'identifiers', minWidth: 144 },
  { id: 'application', label: 'Application', category: 'identifiers', minWidth: 144 },
  { id: 'resource', label: 'Resource', category: 'identifiers', minWidth: 144 },
  { id: 'project', label: 'Project', category: 'identifiers', minWidth: 144 },
  { id: 'deployment', label: 'Deployment', category: 'identifiers', minWidth: 144, mono: true },
  { id: 'function', label: 'Function', category: 'services', minWidth: 144, mono: true },
  { id: 'firewall', label: 'Firewall', category: 'security', minWidth: 144 },
  { id: 'connector', label: 'Connector', category: 'services', minWidth: 144 },
  { id: 'zone', label: 'DNS zone', category: 'request', minWidth: 144 },
  { id: 'networkList', label: 'Network list', category: 'security', minWidth: 144 },
  { id: 'waf', label: 'WAF', category: 'security', minWidth: 144 },
  { id: 'revocationList', label: 'Revocation list', category: 'security', minWidth: 144 },
  { id: 'customPage', label: 'Custom page', category: 'response', minWidth: 144 },
  { id: 'bucket', label: 'Bucket', category: 'services', minWidth: 144, mono: true },
  { id: 'database', label: 'Database', category: 'services', minWidth: 144, mono: true },
  { id: 'stream', label: 'Data stream', category: 'services', minWidth: 144 },
  { id: 'incident', label: 'Incident', category: 'identifiers', minWidth: 200 }
]

export type EventSubject =
  | 'workload'
  | 'application'
  | 'resource'
  | 'project'
  | 'deployment'
  | 'function'
  | 'serviceName'
  | 'firewall'
  | 'connector'
  | 'zone'
  | 'host'
  | 'networkList'
  | 'waf'
  | 'revocationList'
  | 'customPage'
  | 'bucket'
  | 'database'
  | 'stream'

const subjects = reactive<Record<EventSubject, string>>({
  workload: 'storefront',
  application: 'acme-store',
  resource: 'acme-store',
  project: 'acme-store',
  deployment: '',
  function: '',
  serviceName: '',
  firewall: '',
  connector: '',
  zone: '',
  host: '',
  networkList: '',
  waf: '',
  revocationList: '',
  customPage: '',
  bucket: '',
  database: '',
  stream: ''
})

const guarded = (event: EventsExplorerEvent) => ['security', 'access'].includes(event.source)
const requested = (event: EventsExplorerEvent) => event.source === 'http'

const reached: Partial<
  Record<EventSubject, (event: EventsExplorerEvent, index: number) => boolean>
> = {
  connector: requested,
  firewall: guarded,
  networkList: guarded,
  waf: guarded,
  host: (event, index) => requested(event) && index % 3 < 2,
  revocationList: (event, index) => requested(event) && index % 2 === 0,
  customPage: (event) => Number(event.status) >= 400,
  bucket: (event, index) => requested(event) && index % 3 < 2,
  database: (event) => event.source === 'services',
  stream: (_event, index) => index % 2 === 0
}

const subjectsOf = (event: EventsExplorerEvent, index: number) =>
  Object.fromEntries(
    Object.entries(reached)
      .filter(([key, reaches]) => subjects[key as EventSubject] && reaches(event, index))
      .map(([key]) => [key, subjects[key as EventSubject]])
  )

const withSubjects = (event: EventsExplorerEvent, index: number): EventsExplorerEvent => {
  const { workload, application, resource, project, deployment } = subjects
  const { zone } = subjects
  const called = String(event.serviceName ?? '')
  if (zone && event.source === 'http' && index % 5 === 0)
    return {
      id: event.id,
      at: event.at,
      source: 'DNS',
      level: 'Info',
      message: `Answered an ${index % 2 ? 'A' : 'AAAA'} query for www.${zone}`,
      zone,
      country: event.country,
      remoteAddress: event.remoteAddress
    }
  const served = index % 3 < 2
  const next: EventsExplorerEvent = {
    ...event,
    ...(served ? { workload, application, resource, project } : {}),
    ...(served && deployment ? { deployment } : {}),
    ...(served && !called && subjects.serviceName ? { serviceName: subjects.serviceName } : {}),
    ...subjectsOf(event, index)
  }
  if (!called) return next
  const name = served && subjects.function ? subjects.function : called
  return { ...next, function: name, message: event.message.replace(called, name) }
}

export const logEvents = computed(() => recordedEvents.map(withSubjects))

const eventFilterKeys = ['period', 'level', 'source', ...logFields.map((field) => field.id)]

const incidentValue = (value: string) => {
  const incident = sampleIncidents.find((entry) => entry.id === value)
  return incident ? incidentLabel(incident) : value
}

export interface EventsNarrowing {
  filters: EventsExplorerFilters
  exclusions: EventsExplorerFilters
  search: string
}

const EXCLUDED = 'not.'
const SEARCH = 'search'

const textsOf = (value: unknown): string[] =>
  [value]
    .flat()
    .filter((entry) => typeof entry === 'string' || typeof entry === 'number')
    .map(String)
    .filter(Boolean)

const momentOf = (text = '') => {
  const moment = new Date(text)
  return text && !Number.isNaN(moment.getTime()) ? moment : null
}

const periodOf = (text: string): EventFilterValue => {
  const [from, to] = text.split('/')
  const [start, end] = [momentOf(from), momentOf(to)]
  if (start && end ? start <= end : start || end) return { start, end }
  return ['15m', '1h', '6h', '24h'].includes(text) ? text : defaultPeriod
}

const numericFields = new Set(
  logFields
    .filter((field) => recordedEvents.some((event) => typeof event[field.id] === 'number'))
    .map((field) => field.id)
)

const valueOf = (key: string, text: string): EventFilterValue => {
  if (key === 'period') return periodOf(text)
  if (key === 'incident') return incidentValue(text)
  const number = Number(text)
  return numericFields.has(key) && Number.isFinite(number) ? number : text
}

const filtersAt = (query: LocationQueryRaw, prefix = '') =>
  Object.fromEntries(
    [...new Set(eventFilterKeys)].flatMap((key) => {
      const values = textsOf(query[prefix + key]).map((text) => valueOf(key, text))
      return values.length ? [[key, values]] : []
    })
  ) as EventsExplorerFilters

const eventFilters = (query: LocationQueryRaw): EventsExplorerFilters => {
  const filters: EventsExplorerFilters = { period: [defaultPeriod], ...filtersAt(query) }
  for (const key of Object.keys(subjects) as EventSubject[]) {
    const [name] = filters[key] ?? []
    if (typeof name === 'string') subjects[key] = name
  }
  return filters
}

export const eventsNarrowing = (query: LocationQueryRaw): EventsNarrowing => ({
  filters: eventFilters(query),
  exclusions: filtersAt(query, EXCLUDED),
  search: textsOf(query[SEARCH])[0] ?? ''
})

export const filteredEventsQuery = (query: LocationQueryRaw) =>
  eventFilterKeys.some((key) => query[key])

const textOf = (value: EventFilterValue): string => {
  if (!value || typeof value !== 'object') return String(value ?? '')
  const { start, end } = value
  return `${start?.toISOString() ?? ''}/${end?.toISOString() ?? ''}`
}

const queryOf = (filters: EventsExplorerFilters, prefix = '') =>
  Object.entries(filters).flatMap(([key, values]) => {
    const texts = (values ?? []).map(textOf).filter(Boolean)
    return texts.length ? [[prefix + key, texts] as const] : []
  })

export const eventsQuery = (narrowing: EventsNarrowing): Record<string, string[]> =>
  Object.fromEntries([
    ...queryOf(narrowing.filters),
    ...queryOf(narrowing.exclusions, EXCLUDED),
    ...(narrowing.search ? [[SEARCH, [narrowing.search]] as const] : [])
  ])

export const eventsAddress = (narrowing: EventsNarrowing) =>
  new URLSearchParams(
    Object.entries(eventsQuery(narrowing)).flatMap(([key, values]) =>
      values.map((value) => [key, value])
    )
  ).toString()

export const eventsOf = (subject: EventSubject, name: string) =>
  `/console/real-time-events?${new URLSearchParams({ [subject]: name, period: defaultPeriod })}`

const isProject = (path: string) => path.startsWith('/console/projects/')

export const resourceEvents = (path: string, name: string) =>
  eventsOf(isProject(path) ? 'project' : 'workload', name)

const metricSubjects = {
  workload: 'applications',
  application: 'applications',
  serviceName: 'applications',
  host: 'applications',
  function: 'functions',
  zone: 'dns'
} as const satisfies Partial<Record<EventSubject, string>>

export type MetricSubject = keyof typeof metricSubjects

export const metricsOf = (subject: MetricSubject, name: string) =>
  `/console/real-time-metrics?${new URLSearchParams({ product: metricSubjects[subject], [subject]: name })}`

export const resourceMetrics = (path: string, name: string) =>
  isProject(path) ? undefined : metricsOf('workload', name)

export const metricsProperties = (product: string): FilteringProperty[] =>
  Object.entries(metricSubjects).flatMap(([key, owner]) =>
    owner === product
      ? [
          {
            key,
            label: logFields.find((field) => field.id === key)?.label ?? key,
            operators: ['=']
          }
        ]
      : []
  )

export const metricsFilters = (product: string, query: LocationQueryRaw): PropertyFilterQuery => ({
  tokens: metricsProperties(product).flatMap(({ key }) =>
    textsOf(query[key]).map((value) => ({ propertyKey: key, operator: '=' as const, value }))
  ),
  operation: 'and'
})

export const withoutEventFilters = (query: LocationQuery): LocationQuery =>
  Object.fromEntries(
    Object.entries(query).filter(
      ([key]) =>
        key !== SEARCH &&
        !eventFilterKeys.includes(key.startsWith(EXCLUDED) ? key.slice(EXCLUDED.length) : key)
    )
  )

const productSources: Record<string, string> = {
  applications: 'http',
  functions: 'services',
  firewall: 'security'
}

export const metricsEventsQuery = (
  product: string,
  period: string,
  filters?: PropertyFilterQuery
): Record<string, string> => ({
  period: ['15m', '1h', '6h'].includes(period) ? period : '24h',
  ...(productSources[product] ? { source: productSources[product] } : {}),
  ...Object.fromEntries(
    (filters?.tokens ?? []).flatMap((token) =>
      token.propertyKey ? [[token.propertyKey, token.value]] : []
    )
  )
})
