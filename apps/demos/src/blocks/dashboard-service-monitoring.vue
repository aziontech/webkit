<script setup lang="ts">
  import Alert from '@aziontech/ui/alert'
  import type { ChartSeries } from '@aziontech/ui/chart'
  import Link from '@aziontech/ui/link'
  import PageHeader from '@aziontech/ui/page-header'
  import type { StatusIndicatorSeverity } from '@aziontech/ui/status-indicator'
  import type { TagSeverity } from '@aziontech/ui/tag'
  import ToggleGroup from '@aziontech/ui/toggle-group'

  import { useDashboardServiceMonitoring } from './dashboard-service-monitoring.use-dashboard-service-monitoring'
  import MetricChartCard from './dashboard-service-monitoring-metric-chart-card.vue'
  import OpenAlerts from './dashboard-service-monitoring-open-alerts.vue'
  import ServiceTiles from './dashboard-service-monitoring-service-tiles.vue'

  /** The window every tile and chart reads. */
  export type ServiceMonitoringWindow = '1h' | '6h' | '24h'

  /** One service tile. */
  export interface ServiceMonitoringService {
    /** Stable key. */
    id: string
    /** Service name, the tile label. */
    name: string
    /** State in words with its status color; hidden while the service has no latency. */
    status: { label: string; severity: StatusIndicatorSeverity }
    /** p95 latency in milliseconds; null before the service serves traffic. */
    latency: number | null
    /** Change of p95 latency against the previous window, in percent. */
    delta: number | null
    /** p95 latency over the window, for the sparkline, null for an interval with no data. */
    trend: (number | null)[]
  }

  /** The series of one chart over the window. */
  export interface ServiceMonitoringSeriesData {
    /** One label per point of the x axis. */
    labels: string[]
    /** The lines of the chart. */
    series: ChartSeries[]
  }

  /** One open alert in the rail. */
  export interface ServiceMonitoringAlert {
    /** Stable key, used in the alert link. */
    id: string
    /** Color of the level tag. */
    severity: TagSeverity
    /** Level in words. */
    level: string
    /** The threshold that tripped. */
    title: string
    /** The service the alert belongs to. */
    service: string
    /** When the alert opened, relative. */
    openedAt: string
  }

  export interface ServiceMonitoringDashboardProps {
    /** One tile per service. Left out, the sample renders. */
    services?: ServiceMonitoringService[]
    /** Latency percentiles over the window. Left out, the sample renders. */
    latency?: ServiceMonitoringSeriesData
    /** Error rates over the window. Left out, the sample renders. */
    errorRate?: ServiceMonitoringSeriesData
    /** The alerts still open; pass an empty list when none is. Left out, the sample renders. */
    alerts?: ServiceMonitoringAlert[]
    /** The metrics for the window are loading. */
    loading?: boolean
    /** Why the metrics could not load, shown after what did not load in each danger alert. */
    error?: string
  }

  const props = withDefaults(defineProps<ServiceMonitoringDashboardProps>(), {
    services: undefined,
    latency: undefined,
    errorRate: undefined,
    alerts: undefined,
    loading: false,
    error: ''
  })

  const emit = defineEmits<{
    retry: [event: MouseEvent]
  }>()

  const timeWindow = defineModel<ServiceMonitoringWindow>('window', { default: '24h' })

  const { services, latency, errorRate, alerts, deltaLabel, formatLatency, formatRate } =
    useDashboardServiceMonitoring(() => props, timeWindow)

  const windows = [
    { label: '1h', value: '1h' },
    { label: '6h', value: '6h' },
    { label: '24h', value: '24h' }
  ]
</script>

<template>
  <div
    data-layout-fill
    class="relative flex h-dvh min-w-0 flex-col overflow-y-auto xl:flex-row"
  >
    <div class="layout-boundary flex min-w-0 flex-1 flex-col xl:overflow-y-auto">
      <div class="layout-column flex min-w-0 flex-col gap-(--layout-group-gap)">
        <PageHeader
          title="Service monitoring"
          description="Latency and error rate of every service, with the alerts still open."
        >
          <template #actions>
            <ToggleGroup
              v-model="timeWindow"
              :options="windows"
              size="medium"
              aria-label="Window"
            />
          </template>
        </PageHeader>
        <Alert
          v-if="error"
          severity="danger"
          :label="`Couldn't load service monitoring. ${error}`"
          action-label="Retry"
          data-testid="dashboard-service-monitoring__error"
          @action="(event: MouseEvent) => emit('retry', event)"
        />
        <div
          v-if="!loading && !error && alerts.length"
          class="self-start xl:hidden"
        >
          <Link
            href="#open-alerts"
            icon="az az-arrow-down"
            size="medium"
            :label="`${alerts.length} open ${alerts.length === 1 ? 'alert' : 'alerts'}`"
          />
        </div>
        <ServiceTiles
          :services="services"
          :delta-label="deltaLabel"
          :loading="loading"
          :error="error"
        />

        <div class="grid min-w-0 grid-cols-1 gap-(--spacing-md) [--chart-grid-columns:1]">
          <MetricChartCard
            title="Latency"
            hint="Time to the first byte, by percentile, across every service."
            :data="latency"
            :format-value="formatLatency"
            empty-description="Latency appears here once a service serves requests."
            :loading="loading"
            :error="error"
          />

          <MetricChartCard
            title="Error rate"
            hint="Share of responses with a 4xx or 5xx status, across every service."
            :data="errorRate"
            :format-value="formatRate"
            empty-description="Error rates appear here once a service serves requests."
            :loading="loading"
            :error="error"
          />
        </div>
      </div>
    </div>

    <OpenAlerts
      :alerts="alerts"
      :loading="loading"
      :error="error"
    />
  </div>
</template>
