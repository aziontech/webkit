<script setup lang="ts">
  import Button from '@aziontech/ui/button'
  import DataTable, { type TableColumn, type TableExposed } from '@aziontech/ui/data-table'
  import DataTableLoadMore from '@aziontech/ui/data-table-load-more'
  import DataTablePagination from '@aziontech/ui/data-table-pagination'
  import EmptyState from '@aziontech/ui/empty-state'
  import IconButton from '@aziontech/ui/icon-button'
  import Tag from '@aziontech/ui/tag'
  import Tooltip from '@aziontech/ui/tooltip'
  import { useLocale } from '@aziontech/ui/use-locale'
  import { computed, ref } from 'vue'

  import {
    eventLevelSeverity,
    type EventRow,
    formatFieldValue,
    statusSeverity
  } from './view-events-explorer.event-log'
  import { EVENTS_EXPLORER_COPY, type EventsExplorerCopy } from './view-events-explorer.events-explorer-copy'
  import type {
    EventsExplorerEventLevel,
    EventsExplorerField,
    EventsExplorerPaging
  } from './view-events-explorer.vue'

  export interface EventsTableProps {
    /** The matching events. */
    events: EventRow[]
    /** The columns of the table. */
    columns: TableColumn[]
    /** The shown fields without a cell of their own. */
    genericColumns: EventsExplorerField[]
    /** The Status field, when the events have one. */
    statusField?: EventsExplorerField
    /** Id of the open event. */
    selectedKey: string
    /** Time, Level and Source fold into the Event cell. */
    compact: boolean
    /** Every event that matches on the server. */
    total?: number
    /** Pages with a pagination footer, or one list that loads more at its end. */
    paging: EventsExplorerPaging
    /** More events exist after the last one. */
    moreRows: boolean
    /** The next events are loading. */
    loadingMore: boolean
    /** The table shows its loading rows. */
    loading: boolean
    /** No event exists at all. */
    noTraffic: boolean
    /** A filter or a search is set. */
    filtered: boolean
    /** Writes the clock time of the folded Event cell. */
    formatClock: (date: unknown) => string
    /** Copy that replaces the English defaults, key by key. */
    labels?: Partial<EventsExplorerCopy>
  }

  const props = withDefaults(defineProps<EventsTableProps>(), {
    labels: () => ({}),
    statusField: undefined,
    total: undefined
  })

  const emit = defineEmits<{
    open: [event: MouseEvent | KeyboardEvent, row: EventRow]
    'load-more': [event: Event]
    'clear-filters': [event: MouseEvent]
  }>()

  const page = defineModel<number>('page', { required: true })

  const pageSize = defineModel<number>('pageSize', { required: true })

  const copy = computed<EventsExplorerCopy>(() => ({ ...EVENTS_EXPLORER_COPY, ...props.labels }))

  const { formatNumber } = useLocale()

  const tableEl = ref<TableExposed<EventRow> | null>(null)

  const OPEN_ROW_CLASS =
    'flex min-h-0 flex-1 [&_tr:has([data-open-event])]:[--table-row-bg:var(--bg-selected)]!'

  const STATUS_CELL_CLASS =
    'min-w-0 truncate text-body-code-sm tabular-nums text-(--text-default) ' +
    'data-[severity=danger]:text-(--danger-foreground) data-[severity=warning]:text-(--warning-foreground)'

  defineExpose({
    /** Downloads the log shown as CSV. */
    exportCsv: () => tableEl.value?.exportCsv({ filename: 'events.csv' })
  })
</script>

<template>
  <section class="flex min-h-0 min-w-0 flex-1 flex-col">
    <div :class="OPEN_ROW_CLASS">
      <DataTable
        ref="tableEl"
        :data="events"
        :columns="columns"
        row-key="id"
        sortable
        :bordered="false"
        density="compact"
        max-height="100%"
        class="w-full"
        :loading="loading"
        @row-click="(event: MouseEvent | KeyboardEvent, row: EventRow) => emit('open', event, row)"
      >
        <template #header-detail>
          <span class="sr-only">{{ copy.openDocumentHeader }}</span>
        </template>

        <template #cell-detail="{ row }">
          <Tooltip :content="copy.openEvent">
            <IconButton
              :icon="row.id === selectedKey ? 'az az-chevron-down' : 'az az-chevron-right'"
              variant="ghost"
              size="small"
              :aria-label="copy.openEventAriaLabel(row.message, row.time)"
              :aria-expanded="row.id === selectedKey"
              :data-open-event="row.id === selectedKey || undefined"
              @click.stop="emit('open', $event, row)"
            />
          </Tooltip>
        </template>

        <template #cell-time="{ value }">
          <span class="min-w-0 truncate text-body-code-sm tabular-nums text-(--text-muted)">
            {{ value }}
          </span>
        </template>

        <template #cell-level="{ value }">
          <Tag
            :label="String(value)"
            :severity="eventLevelSeverity(value as EventsExplorerEventLevel)"
            size="small"
          />
        </template>

        <template #cell-message="{ value, row }">
          <div
            v-if="compact"
            class="flex min-w-0 flex-col gap-(--spacing-2xs) py-(--spacing-2xs)"
          >
            <div
              class="flex min-w-0 flex-wrap items-center gap-x-(--spacing-xs) gap-y-(--spacing-2xs)"
            >
              <Tag
                :label="String(row.level)"
                :severity="eventLevelSeverity(row.level)"
                size="small"
                class="shrink-0"
              />
              <span class="shrink-0 text-label-code-sm tabular-nums text-(--text-muted)">{{
                formatClock(row.at)
              }}</span>
              <span class="min-w-0 truncate text-body-xs text-(--text-muted)">{{
                row.sourceLabel
              }}</span>
            </div>
            <span class="whitespace-normal break-words text-(--text-default)">{{ value }}</span>
          </div>
          <span
            v-else
            class="min-w-0 truncate text-(--text-default)"
            >{{ value }}</span
          >
        </template>

        <template #cell-status="{ value }">
          <span
            :class="STATUS_CELL_CLASS"
            :data-severity="statusSeverity(value)"
          >
            {{ formatFieldValue(statusField, value, formatNumber) }}
          </span>
        </template>

        <template
          v-for="field in genericColumns"
          :key="field.id"
          #[`cell-${field.id}`]="{ value }"
        >
          <span
            class="min-w-0 truncate text-(--text-default) data-mono:text-body-code-sm data-numeric:tabular-nums"
            :data-mono="field.mono || null"
            :data-numeric="field.align === 'end' || null"
          >
            {{ formatFieldValue(field, value, formatNumber) }}
          </span>
        </template>

        <template #empty>
          <EmptyState
            v-if="noTraffic"
            key="no-traffic"
            size="small"
            icon="az az-inbox"
            :title="copy.noTrafficTitle"
            :description="copy.noTrafficDescription"
          />
          <EmptyState
            v-else-if="filtered"
            key="no-match"
            size="small"
            icon="az az-filter-off"
            :title="copy.noMatchTitle"
            :description="copy.noMatchDescription"
          >
            <template #actions>
              <Button
                :label="copy.clearFilters"
                variant="outline"
                size="small"
                @click="(event: MouseEvent) => emit('clear-filters', event)"
              />
            </template>
          </EmptyState>
          <EmptyState
            v-else
            key="no-events"
            size="small"
            icon="az az-filter-off"
            :title="copy.noEventsTitle"
            :description="copy.noEventsDescription"
          />
        </template>
        <template
          v-if="paging === 'more'"
          #load-more
        >
          <DataTableLoadMore
            :more-rows="moreRows"
            :loading-more="loadingMore"
            @load-more="(event: Event) => emit('load-more', event)"
          />
        </template>
        <template
          v-if="paging === 'pages' && (total ?? events.length) > 0"
          #pagination
        >
          <DataTablePagination
            v-model:page="page"
            v-model:page-size="pageSize"
            :manual="total !== undefined"
            :total="total"
          />
        </template>
      </DataTable>
    </div>
  </section>
</template>
