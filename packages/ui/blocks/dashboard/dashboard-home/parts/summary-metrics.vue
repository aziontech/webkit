<script setup lang="ts">
  import Hint from '@aziontech/ui/hint'
  import StatTile from '@aziontech/ui/stat-tile'
  import { computed, useId } from 'vue'

  import type { HomeDashboardMetrics } from '../dashboard-home.vue'
  import { HOME_COPY, type HomeCopy, metricCopy } from '../home-copy'
  import { homeMetricDefinitions } from '../home-metrics'

  export interface SummaryMetricsProps {
    /** The figure of each metric; a metric left out reads as a dash. */
    metrics: HomeDashboardMetrics
    /** The window the figures cover, shown as a caption under the tiles. */
    range?: string
    /** Copy that replaces the English defaults, key by key. */
    labels?: Partial<HomeCopy>
  }

  const props = withDefaults(defineProps<SummaryMetricsProps>(), {
    range: '',
    labels: () => ({})
  })

  const copy = computed<HomeCopy>(() => ({ ...HOME_COPY, ...props.labels }))

  const headingId = useId()

  const tiles = computed(() =>
    homeMetricDefinitions.map((definition) => ({
      ...definition,
      ...metricCopy(copy.value, definition.id),
      value: props.metrics[definition.id]?.value ?? null
    }))
  )
</script>

<template>
  <section
    :aria-labelledby="headingId"
    class="flex min-w-0 flex-col gap-(--layout-group-gap)"
  >
    <div class="flex items-center gap-(--spacing-xs)">
      <h2
        :id="headingId"
        class="text-title-sm text-(--text-default)"
      >
        {{ copy.summaryMetrics }}
      </h2>
      <Hint :content="copy.summaryMetricsHint" />
    </div>

    <ul class="grid grid-cols-1 gap-(--spacing-md) sm:grid-cols-2 xl:grid-cols-4">
      <li
        v-for="metric in tiles"
        :key="metric.id"
        class="flex min-w-0 flex-col"
      >
        <StatTile
          :label="metric.label"
          :value="metric.value"
          :unit="metric.unit"
        >
          <template #aside>
            <Hint :content="metric.hint" />
          </template>
        </StatTile>
      </li>
    </ul>

    <p
      v-if="range"
      class="text-end text-body-2xs text-pretty text-(--text-muted)"
    >
      {{ range }}
    </p>
  </section>
</template>
