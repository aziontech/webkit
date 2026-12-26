<script setup lang="ts">
  import Card from '@aziontech/ui/card'
  import ListState from '@aziontech/ui/list-state'
  import SeverityTag from '@aziontech/ui/severity-tag'
  import Skeleton from '@aziontech/ui/skeleton'
  import { computed } from 'vue'

  import { ALERTS_COPY, type AlertsCopy } from './dashboard-alerts.alerts-copy'
  import type { AlertsDashboardLevelCount } from './dashboard-alerts.vue'

  export interface OpenBySeverityProps {
    /** Open alerts by severity level. */
    levels: AlertsDashboardLevelCount[]
    /** The period is loading. */
    loading?: boolean
    /** Why the period could not load. */
    error?: string
    /** Copy that replaces the English defaults, key by key. */
    labels?: Partial<AlertsCopy>
  }

  const props = withDefaults(defineProps<OpenBySeverityProps>(), {
    loading: false,
    error: '',
    labels: () => ({})
  })

  const copy = computed<AlertsCopy>(() => ({ ...ALERTS_COPY, ...props.labels }))

  const openTotal = computed(() => props.levels.reduce((sum, level) => sum + level.count, 0))
</script>

<template>
  <div class="@min-[64rem]/dashboard:col-span-4">
    <Card :title="copy.openBySeverity">
      <template #default>
        <div
          v-if="error"
          data-slot="unavailable-band"
          aria-hidden="true"
          class="h-12 w-full rounded-(--shape-control) bg-(--bg-placeholder)"
        />
        <ul
          v-else-if="!loading && openTotal"
          class="flex flex-col gap-(--spacing-md)"
        >
          <li
            v-for="level in levels"
            :key="level.id"
            class="flex items-center justify-between gap-(--spacing-sm)"
          >
            <SeverityTag :severity="level.id" />
            <span class="flex items-baseline gap-(--spacing-xs) tabular-nums">
              <span class="text-body-md text-(--text-default)"><bdi>{{ level.count }}</bdi></span>
              <span class="w-10 text-end text-body-sm text-(--text-muted)"
                ><bdi>{{ Math.round((level.count / openTotal) * 100) }}%</bdi></span
              >
            </span>
          </li>
        </ul>
        <ListState
          v-if="!error"
          size="medium"
          :loading="loading"
          :count="openTotal"
          empty-icon="az az-circle-check"
          :empty-title="copy.noOpenAlertsTitle"
          :empty-description="copy.allClosedDescription"
        >
          <template #loading>
            <ul
              aria-busy="true"
              class="flex flex-col gap-(--spacing-md)"
            >
              <li
                v-for="index in 5"
                :key="index"
                class="flex items-center justify-between gap-(--spacing-sm)"
              >
                <Skeleton
                  width="30%"
                  height="1.25rem"
                />
                <Skeleton
                  width="20%"
                  height="1rem"
                />
              </li>
            </ul>
          </template>
        </ListState>
      </template>
    </Card>
  </div>
</template>
