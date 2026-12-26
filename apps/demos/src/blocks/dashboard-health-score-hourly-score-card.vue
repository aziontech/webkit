<script setup lang="ts">
  import ChartCard from '@aziontech/ui/chart-card'
  import EmptyState from '@aziontech/ui/empty-state'
  import Hint from '@aziontech/ui/hint'
  import Skeleton from '@aziontech/ui/skeleton'
  import Tag from '@aziontech/ui/tag'
  import Tracker from '@aziontech/ui/tracker'
  import { computed } from 'vue'

  import { HEALTH_SCORE_COPY, type HealthScoreCopy } from './dashboard-health-score.health-score-copy'
  import type { HealthScoreHourlyRow } from './dashboard-health-score.vue'

  export interface HourlyScoreCardProps {
    /** One tracker row per application. */
    hourly: HealthScoreHourlyRow[]
    /** The period is loading. */
    loading: boolean
    /** Why the period could not load. */
    error: string
    /** The period in words, for the empty state. */
    phrase: string
    /** Copy that replaces the English defaults, key by key. */
    labels?: Partial<HealthScoreCopy>
  }

  const props = withDefaults(defineProps<HourlyScoreCardProps>(), {
    labels: () => ({})
  })

  const copy = computed<HealthScoreCopy>(() => ({ ...HEALTH_SCORE_COPY, ...props.labels }))

  const hourOf = (label: string | undefined) => (label ?? '').split(', ')[0] ?? ''
  const firstHour = computed(() => hourOf(props.hourly[0]?.blocks[0]?.label))
  const lastHour = computed(() => hourOf(props.hourly[0]?.blocks.at(-1)?.label))
</script>

<template>
  <ChartCard :span="12">
    <ChartCard.Header>
      <span class="inline-flex min-w-0 items-center gap-(--spacing-2xs)">
        <ChartCard.Title>{{ copy.hourlyScore }}</ChartCard.Title>
        <Hint :content="copy.hourlyScoreHint" />
      </span>
    </ChartCard.Header>
    <ChartCard.Content>
      <div
        v-if="error"
        data-slot="unavailable-band"
        aria-hidden="true"
        class="h-12 w-full rounded-(--shape-control) bg-(--bg-placeholder)"
      />
      <ul
        v-else-if="loading"
        aria-busy="true"
        class="flex flex-col gap-(--spacing-sm)"
      >
        <li
          v-for="index in 4"
          :key="index"
          class="grid grid-cols-1 items-center gap-(--spacing-xs) @min-[48rem]/dashboard:grid-cols-[minmax(0,9rem)_1fr_4rem] @min-[48rem]/dashboard:gap-(--spacing-md)"
        >
          <Skeleton
            width="70%"
            height="1rem"
          />
          <Tracker
            :items="[]"
            loading
          />
          <Skeleton
            width="3rem"
            height="1.25rem"
          />
        </li>
      </ul>
      <ul
        v-else-if="hourly.length"
        class="flex flex-col gap-(--spacing-sm)"
      >
        <li
          v-for="application in hourly"
          :key="application.id"
          class="grid grid-cols-1 items-center gap-(--spacing-xs) @min-[48rem]/dashboard:grid-cols-[minmax(0,9rem)_1fr_4rem] @min-[48rem]/dashboard:gap-(--spacing-md)"
        >
          <span class="truncate text-label-md text-(--text-default)">{{ application.name }}</span>
          <Tracker
            :items="application.blocks"
            :aria-label="copy.scorePerHour(application.name)"
          />
          <span class="flex @min-[48rem]/dashboard:justify-end">
            <Tag
              :label="application.band.label"
              :severity="application.band.severity"
              size="small"
            />
          </span>
        </li>
        <li
          v-if="firstHour"
          aria-hidden="true"
          class="grid grid-cols-1 gap-(--spacing-xs) @min-[48rem]/dashboard:grid-cols-[minmax(0,9rem)_1fr_4rem] @min-[48rem]/dashboard:gap-(--spacing-md)"
          data-testid="dashboard-health-score__hours"
        >
          <span class="hidden @min-[48rem]/dashboard:block" />
          <span class="flex justify-between text-label-sm text-(--text-muted) tabular-nums">
            <span><bdi>{{ firstHour }}</bdi></span>
            <span><bdi>{{ lastHour }}</bdi></span>
          </span>
        </li>
      </ul>
      <EmptyState
        v-else
        size="small"
        icon="az az-chart-bar"
        :title="copy.noSamples(phrase)"
        :description="copy.hourlyEmptyDescription"
      />
    </ChartCard.Content>
  </ChartCard>
</template>
