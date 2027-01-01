<script setup lang="ts">
  import { toast } from '@aziontech/ui/toast'

  import { HOME_COPY } from '../home-copy'
  import SummaryActivity from '../parts/summary-activity.vue'
  import SummaryMarketplace from '../parts/summary-marketplace.vue'
  import SummaryMetrics from '../parts/summary-metrics.vue'
  import SummaryUsageCard from '../parts/summary-usage-card.vue'
  import SummaryZones, { type SummaryZoneAction } from '../parts/summary-zones.vue'
  import {
    sampleMetrics,
    sampleSummaryActivity,
    sampleSummaryRange,
    sampleSummaryTemplates,
    sampleSummaryUsage,
    sampleSummaryZones
  } from '../sample'
  import type { SummaryZone } from '../summary-types'

  const messages: Record<SummaryZoneAction, (name: string) => string> = {
    view: HOME_COPY.zoneOpening,
    edit: HOME_COPY.zoneEditing,
    delete: HOME_COPY.zoneDeleting
  }

  const onZoneAction = (
    _event: Event,
    { value, zone }: { value: SummaryZoneAction; zone: SummaryZone }
  ) => toast.info(messages[value](zone.name), { description: HOME_COPY.zoneIdDescription(zone.id) })

  const logsHref = (zone: { domain: string }) =>
    `/real-time-events?${new URLSearchParams({ zone: zone.domain, period: '15m' })}`
  const metricsHref = (zone: { domain: string }) =>
    `/real-time-metrics?${new URLSearchParams({ product: 'dns', zone: zone.domain })}`
</script>

<template>
  <div
    data-block="dashboard/dashboard-home"
    class="@container/dashboard layout-boundary"
  >
    <div
      class="layout-column flex min-w-0 flex-col gap-(--layout-section-gap) @min-[80rem]/dashboard:flex-row @min-[80rem]/dashboard:items-start"
    >
      <div class="flex min-w-0 flex-1 flex-col gap-(--layout-section-gap)">
        <SummaryMetrics
          :metrics="sampleMetrics"
          :range="sampleSummaryRange"
        />
        <SummaryZones
          :zones="sampleSummaryZones"
          :logs-href="logsHref"
          :metrics-href="metricsHref"
          @row-action="onZoneAction"
        />
        <SummaryActivity :activity="sampleSummaryActivity" />
      </div>

      <aside
        :aria-label="HOME_COPY.summaryAside"
        class="flex w-full min-w-0 flex-col gap-(--layout-section-gap) @min-[80rem]/dashboard:max-w-(--container-xs) @min-[80rem]/dashboard:shrink-0"
      >
        <SummaryUsageCard :usage="sampleSummaryUsage" />
        <SummaryMarketplace :templates="sampleSummaryTemplates" />
      </aside>
    </div>
  </div>
</template>
