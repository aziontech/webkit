<script setup lang="ts">
  import BarList, { type BarListItem } from '@aziontech/ui/bar-list'
  import { type ChartColor } from '@aziontech/ui/chart'
  import ChartCard from '@aziontech/ui/chart-card'
  import Hint from '@aziontech/ui/hint'

  export interface ActorBarCardProps {
    /** The card title. */
    title: string
    /** One sentence on what the bars count. */
    hint: string
    /** The bars, largest first. */
    items: BarListItem[]
    /** Writes a bar value. */
    formatValue: (value: number) => string
    /** Hue of the bars. */
    color?: ChartColor
    /** Title of the empty state. */
    emptyTitle: string
    /** Accessible name of the list. */
    listLabel: string
    /** The period is loading. */
    loading?: boolean
    /** Why the period could not load; the card shows a quiet band in place of its content, and the page alert carries the message. */
    error?: string
  }

  withDefaults(defineProps<ActorBarCardProps>(), { color: 1, loading: false, error: '' })
</script>

<template>
  <ChartCard :span="4">
    <ChartCard.Header>
      <span class="inline-flex min-w-0 flex-1 items-center gap-(--spacing-2xs)">
        <ChartCard.Title class="grow-0">{{ title }}</ChartCard.Title>
        <Hint :content="hint" />
      </span>
    </ChartCard.Header>
    <ChartCard.Content>
      <div
        v-if="error"
        data-slot="unavailable-band"
        aria-hidden="true"
        class="h-12 w-full rounded-(--shape-control) bg-(--bg-placeholder)"
      />
      <BarList
        v-else
        :items="items"
        :format-value="formatValue"
        :color="color"
        :loading="loading"
        :empty-title="emptyTitle"
        :aria-label="listLabel"
      />
    </ChartCard.Content>
  </ChartCard>
</template>
