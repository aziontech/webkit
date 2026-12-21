import type { DashboardGridLayoutItem } from '@aziontech/ui/dashboard-grid'
import type { PropertyFilterQuery } from '@aziontech/ui/property-filter'
import { readonly, type Ref, ref, watch } from 'vue'
import type { LocationQuery } from 'vue-router'

import { sampleAlerts, sampleOpenByLevel } from '../blocks/dashboard-alerts.sample'
import type {
  AlertsDashboardAlert,
  AlertsDashboardLevelCount
} from '../blocks/dashboard-alerts.vue'
import { sampleIncidents } from '../blocks/dashboard-health-score.sample'
import type { HealthScoreIncident } from '../blocks/dashboard-health-score.vue'
import { sampleAlerts as sampleServiceAlerts } from '../blocks/dashboard-service-monitoring.sample'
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
  href: `/real-time-events?incident=${incident.id}`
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

export const logEvents: EventsExplorerEvent[] = [...sampleEvents, ...incidentEvents].sort(
  (first, second) => second.at.getTime() - first.at.getTime()
)

export const logFields: EventsExplorerField[] = [
  ...sampleFields,
  { id: 'incident', label: 'Incident', category: 'identifiers', minWidth: 200 }
]

const eventFilterKeys = ['period', 'level', 'source', ...logFields.map((field) => field.id)]

const incidentValue = (value: string) => {
  const incident = sampleIncidents.find((entry) => entry.id === value)
  return incident ? incidentLabel(incident) : value
}

export const eventFilters = (query: LocationQuery): EventsExplorerFilters => {
  const filters: EventsExplorerFilters = { period: ['24h'] }
  for (const key of new Set(eventFilterKeys)) {
    const values = [query[key]].flat().filter((value) => typeof value === 'string' && value !== '')
    if (values.length)
      filters[key] = values.map((value) =>
        key === 'incident' ? incidentValue(String(value)) : String(value)
      )
  }
  return filters
}

export const withoutEventFilters = (query: LocationQuery): LocationQuery =>
  Object.fromEntries(Object.entries(query).filter(([key]) => !eventFilterKeys.includes(key)))

const productSources: Record<string, string> = {
  applications: 'http',
  functions: 'services',
  firewall: 'security'
}

export const metricsEventsQuery = (product: string, period: string): Record<string, string> => ({
  period: period === '1h' ? '1h' : '24h',
  ...(productSources[product] ? { source: productSources[product] } : {})
})
