<script setup lang="ts">
  import Button from '@aziontech/ui/button'
  import DataTable, { type TableColumn } from '@aziontech/ui/data-table'
  import DataTablePagination from '@aziontech/ui/data-table-pagination'
  import EmptyState from '@aziontech/ui/empty-state'
  import PropertyFilter, {
    type FilteringProperty,
    type PropertyFilterQuery
  } from '@aziontech/ui/property-filter'
  import { matchesQuery } from '@aziontech/ui/use-collection'
  import { computed } from 'vue'

  import { ANALYTICS_COPY, type AnalyticsCopy } from './dashboard-analytics.analytics-copy'

  export interface SearchTableProps {
    /** The rows; each has an id and a requests count. */
    rows: object[]
    /** The table columns; free text searches their fields. */
    columns: TableColumn[]
    /** Placeholder and accessible name of the filter. */
    filterLabel: string
    /** Writes the requests count of a row. */
    formatCount: (value: number) => string
    /** Writes the data transferred by a row, in bytes; unset prints the value as it is. */
    formatBytes?: (value: number) => string
    /** The rows are loading. */
    loading?: boolean
    /** Title of the empty state when there are no rows; empty never shows it. */
    emptyTitle?: string
    /** Description of the empty state when there are no rows. */
    emptyDescription?: string
    /** The properties the filter offers beside free text; empty keeps free text only. */
    filterProperties?: FilteringProperty[]
    /** Copy that replaces the English defaults, key by key. */
    labels?: Partial<AnalyticsCopy>
  }

  const props = withDefaults(defineProps<SearchTableProps>(), {
    formatBytes: undefined,
    loading: false,
    emptyTitle: '',
    emptyDescription: '',
    filterProperties: () => [],
    labels: () => ({})
  })

  const query = defineModel<PropertyFilterQuery>('query', {
    default: () => ({ tokens: [], operation: 'and' })
  })

  const copy = computed<AnalyticsCopy>(() => ({ ...ANALYTICS_COPY, ...props.labels }))

  const filtering = computed(() => query.value.tokens.length > 0)
  const clearFilters = () => {
    query.value = { tokens: [], operation: 'and' }
  }

  const matchingRows = computed(() =>
    props.rows.filter((row) =>
      matchesQuery(
        row,
        query.value,
        props.filterProperties,
        props.columns.flatMap((column) => column.accessorKey ?? [])
      )
    )
  )
</script>

<template>
  <div class="flex min-w-0 flex-col gap-(--spacing-sm)">
    <div class="flex min-w-0 items-start gap-(--layout-group-gap)">
      <div class="flex min-w-0 grow">
        <PropertyFilter
          v-model:query="query"
          :properties="filterProperties"
          :total-count="matchingRows.length"
          :show-clear="loading || matchingRows.length > 0"
          :placeholder="filterLabel"
          :aria-label="filterLabel"
        />
      </div>
    </div>

    <div class="min-w-0">
      <DataTable
        :data="matchingRows"
        :columns="columns"
        row-key="id"
        sortable
        density="compact"
        stackable
        bordered
        :loading="loading"
      >
        <template #empty>
          <EmptyState
            key="empty-state-1"
            v-if="emptyTitle && !rows.length"
            size="small"
            icon="az az-chart-line"
            :title="emptyTitle"
            :description="emptyDescription"
          />
          <EmptyState
            key="empty-state-2"
            v-else
            size="small"
            icon="az az-search"
            :title="copy.noMatchingRows"
            :description="copy.noMatchFilters"
          >
            <template
              v-if="filtering"
              #actions
            >
              <Button
                :label="copy.clearFilters"
                variant="outline"
                size="small"
                @click="clearFilters"
              />
            </template>
          </EmptyState>
        </template>

        <template #cell-requests="{ row }">
          <span class="tabular-nums">{{
            formatCount('requests' in row ? Number(row.requests) : 0)
          }}</span>
        </template>
        <template #cell-dataTransferred="{ row }">
          <span class="tabular-nums">{{
            formatBytes && 'dataTransferred' in row
              ? formatBytes(Number(row.dataTransferred))
              : String('dataTransferred' in row ? row.dataTransferred : '')
          }}</span>
        </template>
        <template #pagination>
          <DataTablePagination
            :page-size="5"
            :page-size-options="[5, 10, 25]"
          />
        </template>
      </DataTable>
    </div>
  </div>
</template>
