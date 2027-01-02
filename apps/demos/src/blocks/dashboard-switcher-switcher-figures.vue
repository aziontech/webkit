<script setup lang="ts">
  import Hint from '@aziontech/ui/hint'
  import StatTile from '@aziontech/ui/stat-tile'
  import { computed } from 'vue'

  import { SWITCHER_COPY, type SwitcherCopy } from './dashboard-switcher.switcher-copy'
  import type { DashboardSwitcherFormatters } from './dashboard-switcher.use-dashboard-switcher'
  import type {
    DashboardSwitcherFigure,
    DashboardSwitcherFigureValue
  } from './dashboard-switcher.vue'

  export interface SwitcherFiguresProps {
    /** The key figures of the selected view. */
    figures: DashboardSwitcherFigure[]
    /** Figure values by figure id; null before the data loads. */
    values: Record<string, DashboardSwitcherFigureValue> | null
    /** One formatter per figure format. */
    formatters: DashboardSwitcherFormatters
    /** The comparison shown under each delta. */
    deltaLabel: string
    /** The first load is in flight; the tiles show their loading state. */
    loading: boolean
    /** Why the dashboard could not load; each tile shows a dash over a Could not load band. */
    error: string
    /** Copy that replaces the English defaults, key by key. */
    labels?: Partial<SwitcherCopy>
  }

  const props = withDefaults(defineProps<SwitcherFiguresProps>(), {
    labels: () => ({})
  })

  const copy = computed<SwitcherCopy>(() => ({ ...SWITCHER_COPY, ...props.labels }))

  const PLACEHOLDER_TREND: (number | null)[] = [null]
  const figureValue = (id: string) => props.values?.[id]
  const tileTrend = (trend?: (number | null)[]) => (trend?.length ? trend : PLACEHOLDER_TREND)
</script>

<template>
  <ul
    :aria-label="copy.keyFigures"
    class="grid grid-cols-1 gap-(--spacing-md) @min-[40rem]/dashboard:grid-cols-2 @min-[80rem]/dashboard:grid-cols-4"
  >
    <li
      v-for="figure in figures"
      :key="figure.id"
      class="flex min-w-0 flex-col"
    >
      <StatTile
        :label="figure.label"
        :value="figureValue(figure.id)?.value ?? null"
        :format-value="formatters[figure.format]"
        :delta="figureValue(figure.id)?.delta ?? null"
        :delta-label="deltaLabel"
        :inverse="figure.inverse"
        :trend="tileTrend(figureValue(figure.id)?.trend)"
        :loading="loading"
        :error="error"
      >
        <template #aside>
          <Hint :content="figure.hint" />
        </template>
      </StatTile>
    </li>
  </ul>
</template>
