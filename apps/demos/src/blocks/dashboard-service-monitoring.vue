<script setup lang="ts">
  import Alert from '@aziontech/ui/alert'
  import type { ChartSeries } from '@aziontech/ui/chart'
  import ConfigProvider from '@aziontech/ui/config-provider'
  import Link from '@aziontech/ui/link'
  import PageHeader from '@aziontech/ui/page-header'
  import type { StatusIndicatorSeverity } from '@aziontech/ui/status-indicator'
  import type { TagSeverity } from '@aziontech/ui/tag'
  import ToggleGroup from '@aziontech/ui/toggle-group'
  import { computed, useId } from 'vue'

  import { SERVICE_MONITORING_COPY, type ServiceMonitoringCopy } from './dashboard-service-monitoring.service-monitoring-copy'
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
    /** When the alert opened, an ISO 8601 string; the rail shows it as relative time. Text that is not a date shows as written. */
    openedAt: string
  }

  /** Copy that replaces the English defaults, key by key. */
  export type ServiceMonitoringDashboardLabels = Partial<ServiceMonitoringCopy>

  export interface ServiceMonitoringDashboardProps {
    /** One tile per service. Left out, the page shows no tiles. */
    services?: ServiceMonitoringService[]
    /** Latency percentiles over the window. Left out, the card shows its empty state. */
    latency?: ServiceMonitoringSeriesData
    /** Error rates over the window. Left out, the card shows its empty state. */
    errorRate?: ServiceMonitoringSeriesData
    /** The alerts still open; empty or left out, the rail says none is open. */
    alerts?: ServiceMonitoringAlert[]
    /** The moment the alert times count from. Left out, the real clock. */
    now?: Date
    /** The metrics for the window are loading. */
    loading?: boolean
    /** Why the metrics could not load; one danger alert under the heading shows it with Try again and every card shows a quiet band. */
    error?: string
    /** Copy that replaces the English defaults, key by key. */
    labels?: ServiceMonitoringDashboardLabels
  }

  const props = withDefaults(defineProps<ServiceMonitoringDashboardProps>(), {
    services: undefined,
    latency: undefined,
    errorRate: undefined,
    alerts: undefined,
    now: undefined,
    loading: false,
    error: '',
    labels: () => ({})
  })

  const emit = defineEmits<{
    retry: [event: MouseEvent]
  }>()

  const timeWindow = defineModel<ServiceMonitoringWindow>('window', { default: '24h' })

  const openAlertsId = useId()

  const copy = computed<ServiceMonitoringCopy>(() => ({
    ...SERVICE_MONITORING_COPY,
    ...props.labels
  }))

  const { services, latency, errorRate, alerts, deltaLabel, formatLatency, formatRate } =
    useDashboardServiceMonitoring(
      () => props,
      timeWindow,
      () => copy.value
    )

  const windows = computed(() => [
    { label: copy.value.window1h, value: '1h' },
    { label: copy.value.window6h, value: '6h' },
    { label: copy.value.window24h, value: '24h' }
  ])
</script>

<template>
  <div
    data-block="dashboard/dashboard-service-monitoring"
    data-layout-fill
    class="relative flex h-dvh min-w-0 flex-col overflow-y-auto xl:flex-row"
  >
    <div class="layout-boundary flex min-w-0 flex-1 flex-col xl:overflow-y-auto">
      <div
        class="@container/dashboard layout-column flex min-w-0 flex-col gap-(--layout-group-gap)"
      >
        <PageHeader
          :title="copy.title"
          :description="copy.description"
        >
          <template #actions>
            <ToggleGroup
              v-model="timeWindow"
              :options="windows"
              size="medium"
              fluid
              :aria-label="copy.window"
            />
          </template>
        </PageHeader>
        <Alert
          v-if="error"
          severity="danger"
          :label="copy.loadError(error)"
          :action-label="copy.retry"
          data-testid="dashboard-service-monitoring__error"
          @action="(event: MouseEvent) => emit('retry', event)"
        />
        <div
          v-if="!loading && !error && alerts.length"
          class="self-start xl:hidden"
        >
          <Link
            :href="`#${openAlertsId}`"
            size="medium"
            :label="copy.openAlertsLink(alerts.length)"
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
            :title="copy.latencyTitle"
            :hint="copy.latencyHint"
            :data="latency"
            :format-value="formatLatency"
            :empty-description="copy.latencyEmpty"
            :labels="labels"
            :loading="loading"
            :error="error"
          />

          <MetricChartCard
            :title="copy.errorRateTitle"
            :hint="copy.errorRateHint"
            :data="errorRate"
            :format-value="formatRate"
            :empty-description="copy.errorRateEmpty"
            :labels="labels"
            :loading="loading"
            :error="error"
          />
        </div>
      </div>
    </div>

    <div class="layout-boundary-inline shrink-0 pb-(--layout-boundary-end) xl:contents">
      <ConfigProvider
        :now="now"
        class="layout-column xl:contents"
      >
        <OpenAlerts
          :id="openAlertsId"
          :alerts="alerts"
          :loading="loading"
          :error="error"
          :labels="labels"
        />
      </ConfigProvider>
    </div>
  </div>
</template>
