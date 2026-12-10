<script setup lang="ts">
  import Card from '@aziontech/ui/card'
  import EmptyState from '@aziontech/ui/empty-state'
  import Progress from '@aziontech/ui/progress'
  import Skeleton from '@aziontech/ui/skeleton'
  import Tag from '@aziontech/ui/tag'
  import { computed } from 'vue'

  import type {
    ExecutiveSummaryDashboardFormat,
    ExecutiveSummaryDashboardGoal
  } from '../dashboard-executive-summary.vue'
  import { EXECUTIVE_SUMMARY_COPY, type ExecutiveSummaryCopy } from '../executive-summary-copy'

  export interface GoalsCardProps {
    /** The quarter the goals belong to. */
    quarter: string
    /** The quarter goals. */
    goals: ExecutiveSummaryDashboardGoal[]
    /** Writes a figure in each format. */
    formatters: Record<ExecutiveSummaryDashboardFormat, (value: number) => string>
    /** The goals are loading. */
    loading: boolean
    /** Why the goals could not load. */
    error: string
    /** Copy that replaces the English defaults, key by key. */
    labels?: Partial<ExecutiveSummaryCopy>
  }

  const props = withDefaults(defineProps<GoalsCardProps>(), {
    labels: () => ({})
  })

  const copy = computed<ExecutiveSummaryCopy>(() => ({
    ...EXECUTIVE_SUMMARY_COPY,
    ...props.labels
  }))
</script>

<template>
  <Card :title="copy.goalsTitle(quarter)">
    <template #default>
      <div
        v-if="error"
        data-slot="unavailable-band"
        aria-hidden="true"
        class="h-12 w-full rounded-(--shape-control) bg-(--bg-placeholder)"
      />
      <ul
        v-else-if="loading"
        aria-busy="true"
        class="flex flex-col gap-(--spacing-md)"
      >
        <li
          v-for="index in 5"
          :key="index"
          class="flex flex-col gap-(--spacing-xs)"
        >
          <Skeleton
            width="60%"
            height="1rem"
          />
          <Skeleton height="0.5rem" />
          <Skeleton
            width="40%"
            height="0.75rem"
          />
        </li>
      </ul>
      <ul
        v-else-if="goals.length"
        class="flex flex-col gap-(--spacing-md)"
      >
        <li
          v-for="goal in goals"
          :key="goal.id"
          class="flex flex-col gap-(--spacing-xs)"
        >
          <div class="flex min-w-0 items-center justify-between gap-(--spacing-sm)">
            <span class="truncate text-label-md text-(--text-default)">{{ goal.label }}</span>
            <Tag
              :label="goal.status.label"
              :severity="goal.status.severity"
              size="small"
            />
          </div>
          <Progress
            :value="goal.current"
            :max="goal.target"
            size="small"
            :severity="goal.status.severity"
            :aria-label="goal.label"
            :aria-valuetext="
              copy.goalProgress(
                formatters[goal.format](goal.current),
                formatters[goal.format](goal.target)
              )
            "
          />
          <div
            class="flex items-center justify-between gap-(--spacing-sm) text-body-sm text-(--text-muted)"
          >
            <span
              class="tabular-nums"
              dir="auto"
            >
              {{
                copy.goalProgress(
                  formatters[goal.format](goal.current),
                  formatters[goal.format](goal.target)
                )
              }}
            </span>
            <span
              class="tabular-nums"
              dir="ltr"
              >{{ Math.round((goal.current / goal.target) * 100) }}%</span
            >
          </div>
        </li>
      </ul>
      <EmptyState
        v-else
        size="small"
        icon="az az-flag"
        :title="copy.goalsEmptyTitle(quarter)"
        :description="copy.goalsEmptyDescription"
      />
    </template>
  </Card>
</template>
