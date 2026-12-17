<script setup lang="ts">
  import StatTile from '@aziontech/ui/stat-tile'
  import StatusIndicator from '@aziontech/ui/status-indicator'

  import type { ServiceMonitoringService } from '../dashboard-service-monitoring.vue'

  export interface ServiceTilesProps {
    /** One tile per service. */
    services: ServiceMonitoringService[]
    /** What each tile's delta compares against. */
    deltaLabel: string
    /** The metrics for the window are loading. */
    loading?: boolean
    /** Why the metrics could not load. */
    error?: string
  }

  withDefaults(defineProps<ServiceTilesProps>(), {
    loading: false,
    error: ''
  })

  const PLACEHOLDER_TREND: (number | null)[] = [null]
  const tileTrend = (trend: (number | null)[]) => (trend.length ? trend : PLACEHOLDER_TREND)
  const formatLatencyFigure = (value: number) => String(Math.round(value))
</script>

<template>
  <ul
    class="m-0 grid list-none grid-cols-1 gap-(--spacing-md) p-0 @min-[48rem]/dashboard:grid-cols-2 @min-[96rem]/dashboard:grid-cols-3"
  >
    <li
      v-for="service in services"
      :key="service.id"
      class="flex min-w-0 flex-col"
    >
      <StatTile
        :label="service.name"
        :value="service.latency"
        :format-value="formatLatencyFigure"
        unit="ms"
        :delta="service.status.severity === 'danger' ? null : service.delta"
        :delta-label="deltaLabel"
        inverse
        :trend="tileTrend(service.trend)"
        :loading="loading"
        :error="error"
      >
        <template #aside>
          <StatusIndicator
            v-if="!loading && service.latency !== null"
            :severity="service.status.severity"
            :label="service.status.label"
          />
        </template>
      </StatTile>
    </li>
  </ul>
</template>
