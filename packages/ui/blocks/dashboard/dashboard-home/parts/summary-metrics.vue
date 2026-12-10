<script setup lang="ts">
  import Hint from '@aziontech/ui/hint'
  import StatTile from '@aziontech/ui/stat-tile'
  import { computed } from 'vue'

  import { HOME_COPY, type HomeCopy, metricCopy } from '../home-copy'
  import { homeMetricDefinitions } from '../home-metrics'
  import { sampleMetrics, sampleSummaryRange } from '../sample'

  export interface SummaryMetricsProps {
    /** Copy that replaces the English defaults, key by key. */
    labels?: Partial<HomeCopy>
  }

  const props = withDefaults(defineProps<SummaryMetricsProps>(), {
    labels: () => ({})
  })

  const copy = computed<HomeCopy>(() => ({ ...HOME_COPY, ...props.labels }))

  const metrics = computed(() =>
    homeMetricDefinitions.map((definition) => ({
      ...definition,
      ...metricCopy(copy.value, definition.id),
      value: sampleMetrics[definition.id]?.value ?? null
    }))
  )
  const metricsRange = sampleSummaryRange
</script>

<template>
  <section
    aria-labelledby="summary-metrics"
    class="flex min-w-0 flex-col gap-(--layout-group-gap)"
  >
    <div class="flex items-center gap-(--spacing-xs)">
      <h2
        id="summary-metrics"
        class="text-title-sm text-(--text-default)"
      >
        {{ copy.summaryMetrics }}
      </h2>
      <Hint :content="copy.summaryMetricsHint" />
    </div>

    <ul class="grid grid-cols-1 gap-(--spacing-md) sm:grid-cols-2 xl:grid-cols-4">
      <li
        v-for="metric in metrics"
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

    <p class="text-end text-body-2xs text-pretty text-(--text-muted)">
      {{ metricsRange }}
    </p>
  </section>
</template>
