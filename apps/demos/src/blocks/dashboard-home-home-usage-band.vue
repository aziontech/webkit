<script setup lang="ts">
  import Hint from '@aziontech/ui/hint'
  import StatTile from '@aziontech/ui/stat-tile'
  import StatTileGroup from '@aziontech/ui/stat-tile-group'
  import { computed } from 'vue'

  import { HOME_COPY, type HomeCopy } from './dashboard-home.home-copy'
  import type { HomeMetricDefinition } from './dashboard-home.home-metrics'

  /** One usage tile, its definition and its measured figure. */
  export interface HomeUsageTile extends HomeMetricDefinition {
    /** The figure; null reads as a dash. */
    value: number | null
    /** Change against the previous window; null hides the delta. */
    delta: number | null
  }

  export interface HomeUsageBandProps {
    /** The usage tiles, in the order they render. */
    tiles: HomeUsageTile[]
    /** What every delta compares against. */
    comparison: string
    /** The figures are loading. */
    loading: boolean
    /** Why the figures could not load; empty shows the tiles. */
    error: string
    /** Copy that replaces the English defaults, key by key. */
    labels?: Partial<HomeCopy>
  }

  const props = withDefaults(defineProps<HomeUsageBandProps>(), {
    labels: () => ({})
  })

  const copy = computed<HomeCopy>(() => ({ ...HOME_COPY, ...props.labels }))
</script>

<template>
  <aside
    class="flex w-full shrink-0 flex-col"
    :aria-label="copy.usage"
  >
    <div class="min-w-0">
      <div
        v-if="error"
        data-slot="unavailable-band"
        aria-hidden="true"
        class="h-12 w-full rounded-(--shape-control) bg-(--bg-placeholder)"
      />
      <StatTileGroup v-else>
        <StatTile
          v-for="metric in tiles"
          :key="metric.label"
          :label="metric.label"
          :value="metric.value"
          :unit="metric.unit"
          :delta="metric.delta"
          :delta-label="comparison"
          :loading="loading"
          :error="error"
        >
          <template #aside>
            <Hint :content="metric.hint" />
          </template>
        </StatTile>
      </StatTileGroup>
    </div>
  </aside>
</template>
