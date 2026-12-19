import { useLocale } from '@aziontech/ui/use-locale'
import { computed, type ComputedRef, type Ref } from 'vue'

import { sampleAlerts, sampleErrorRate, sampleLatency, sampleServices } from './dashboard-service-monitoring.sample'
import type { ServiceMonitoringCopy } from './dashboard-service-monitoring.service-monitoring-copy'
import type {
  ServiceMonitoringAlert,
  ServiceMonitoringDashboardProps,
  ServiceMonitoringSeriesData,
  ServiceMonitoringService,
  ServiceMonitoringWindow
} from './dashboard-service-monitoring.vue'

const noSeries: ServiceMonitoringSeriesData = { labels: [], series: [] }

const deltaKeys = {
  '1h': 'deltaLabel1h',
  '6h': 'deltaLabel6h',
  '24h': 'deltaLabel24h'
} as const satisfies Record<ServiceMonitoringWindow, keyof ServiceMonitoringCopy>

export interface UseDashboardServiceMonitoringReturn {
  /** One tile per service. */
  services: ComputedRef<ServiceMonitoringService[]>
  /** Latency percentiles over the window. */
  latency: ComputedRef<ServiceMonitoringSeriesData>
  /** Error rates over the window. */
  errorRate: ComputedRef<ServiceMonitoringSeriesData>
  /** The alerts still open. */
  alerts: ComputedRef<ServiceMonitoringAlert[]>
  /** What a tile's delta compares against. */
  deltaLabel: ComputedRef<string>
  /** Formats a latency in milliseconds. */
  formatLatency: (value: number) => string
  /** Formats an error rate in percent. */
  formatRate: (value: number) => string
}

export function useDashboardServiceMonitoring(
  source: () => ServiceMonitoringDashboardProps,
  timeWindow: Ref<ServiceMonitoringWindow>,
  copy: () => ServiceMonitoringCopy
): UseDashboardServiceMonitoringReturn {
  const blocked = computed(() => !!source().loading || !!source().error)
  const services = computed(() => source().services ?? (blocked.value ? [] : sampleServices))
  const latency = computed(
    () => source().latency ?? (blocked.value ? noSeries : sampleLatency[timeWindow.value])
  )
  const errorRate = computed(
    () => source().errorRate ?? (blocked.value ? noSeries : sampleErrorRate[timeWindow.value])
  )
  const alerts = computed(() => source().alerts ?? (blocked.value ? [] : sampleAlerts))

  const deltaLabel = computed(() => copy()[deltaKeys[timeWindow.value]])

  const formatLatency = (value: number) => `${Math.round(value)} ms`
  const { formatNumber } = useLocale()
  const fixed = (value: number, digits: number) =>
    formatNumber(value, { minimumFractionDigits: digits, maximumFractionDigits: digits })
  const formatRate = (value: number) => {
    const digits = value === 0 || value >= 10 ? 0 : value >= 1 ? 1 : 2
    return `${fixed(value, digits)}%`
  }

  return { services, latency, errorRate, alerts, deltaLabel, formatLatency, formatRate }
}
