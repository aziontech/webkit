<script setup lang="ts">
  import Tag from '@aziontech/ui/tag'
  import { useLocale } from '@aziontech/ui/use-locale'
  import { computed } from 'vue'

  import {
    eventLevelSeverity,
    type EventRow,
    formatFieldValue,
    hasEventValue,
    statusSeverity
  } from './view-events-explorer.event-log'
  import type { EventsExplorerField } from './view-events-explorer.vue'

  export interface EventLinesProps {
    /** The event the lines show. */
    event: EventRow
    /** The clock time, as the first line shows it. */
    clock: string
    /** The fields that have no column, on a last line of their own. */
    fields: EventsExplorerField[]
  }

  const props = defineProps<EventLinesProps>()

  const { formatNumber } = useLocale()

  const SELF_EXPLAINED = new Set(['host', 'status'])

  const facts = computed(() =>
    props.fields
      .filter((field) => hasEventValue(props.event, field.id))
      .map((field) => ({
        id: field.id,
        label: field.label,
        named: !SELF_EXPLAINED.has(field.id),
        value: formatFieldValue(field, props.event[field.id], formatNumber),
        severity: field.id === 'status' ? statusSeverity(props.event[field.id]) : null
      }))
  )
</script>

<template>
  <div class="flex min-w-0 flex-col gap-(--spacing-2xs) py-(--spacing-2xs)">
    <div class="flex min-w-0 flex-wrap items-center gap-x-(--spacing-xs) gap-y-(--spacing-2xs)">
      <Tag
        :label="String(event.level)"
        :severity="eventLevelSeverity(event.level)"
        size="small"
        class="shrink-0"
      />
      <span class="shrink-0 text-label-code-sm tabular-nums text-(--text-muted)"
        ><bdi>{{ clock }}</bdi></span
      >
      <span class="min-w-0 truncate text-body-xs text-(--text-muted)">{{ event.sourceLabel }}</span>
    </div>
    <span
      dir="auto"
      class="whitespace-normal break-words text-(--text-default) [text-align:-webkit-match-parent] [text-align:match-parent]"
      >{{ event.message }}</span
    >
    <span
      v-if="facts.length"
      class="flex min-w-0 flex-wrap gap-x-(--spacing-sm) gap-y-(--spacing-2xs) whitespace-normal"
      data-testid="event-lines__facts"
    >
      <span
        v-for="fact in facts"
        :key="fact.id"
        class="min-w-0 wrap-anywhere text-body-code-sm tabular-nums text-(--text-muted) data-[severity=danger]:text-(--text-danger)"
        :data-severity="fact.severity"
      >
        <span :class="fact.named ? 'text-body-xs' : 'sr-only'">{{ fact.label }}{{ ' ' }}</span
        ><bdi>{{ fact.value }}</bdi>
      </span>
    </span>
  </div>
</template>
