<script setup lang="ts">
  import Button from '@aziontech/ui/button'
  import DataTable, { type TableColumn } from '@aziontech/ui/data-table'
  import DataTablePagination from '@aziontech/ui/data-table-pagination'
  import EmptyState from '@aziontech/ui/empty-state'
  import Input from '@aziontech/ui/input'
  import ToggleGroup, { type ToggleGroupOption } from '@aziontech/ui/toggle-group'
  import { matchesText } from '@aziontech/ui/use-collection'
  import { computed } from 'vue'

  import { ANALYTICS_COPY, type AnalyticsCopy } from './dashboard-analytics.analytics-copy'

  export interface SearchTableProps {
    /** The rows; each has an id and a requests count. */
    rows: object[]
    /** The table columns. */
    columns: TableColumn[]
    /** Placeholder and accessible name of the search field. */
    searchLabel: string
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
    /** The options of the filter toggle beside the search; empty hides it. */
    filters?: ToggleGroupOption[]
    /** Accessible name of the filter toggle. */
    filterLabel?: string
    /** Copy that replaces the English defaults, key by key. */
    labels?: Partial<AnalyticsCopy>
  }

  const props = withDefaults(defineProps<SearchTableProps>(), {
    formatBytes: undefined,
    loading: false,
    emptyTitle: '',
    emptyDescription: '',
    filters: () => [],
    filterLabel: '',
    labels: () => ({})
  })

  const search = defineModel<string>('search', { default: '' })
  const filter = defineModel<string>('filter', { default: 'all' })

  const copy = computed<AnalyticsCopy>(() => ({ ...ANALYTICS_COPY, ...props.labels }))

  const onFilter = (value: string | number | undefined) => {
    filter.value = value === undefined ? 'all' : String(value)
  }

  const noMatch = () =>
    props.filters.length ? copy.value.noMatchSearchOrClass : copy.value.noMatchSearch
  const matchingRows = computed(() =>
    props.rows.filter((row) =>
      matchesText(
        row,
        search.value,
        props.columns.flatMap((column) => column.accessorKey ?? [])
      )
    )
  )
</script>

<template>
  <div class="flex min-w-0 flex-col gap-(--spacing-sm)">
    <div class="flex min-w-0 flex-wrap items-center gap-(--spacing-xs)">
      <div class="min-w-36 grow basis-(--container-3xs)">
        <Input
          v-model="search"
          size="medium"
          :placeholder="searchLabel"
          :aria-label="searchLabel"
        >
          <template #leading>
            <i
              class="az az-search"
              aria-hidden="true"
            />
          </template>
        </Input>
      </div>
      <ToggleGroup
        v-if="filters.length"
        :model-value="filter"
        :options="filters"
        size="medium"
        :aria-label="filterLabel"
        @update:model-value="onFilter"
      />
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
            :description="noMatch()"
          >
            <template
              v-if="search"
              #actions
            >
              <Button
                :label="copy.clearSearch"
                variant="outline"
                size="small"
                @click="search = ''"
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
