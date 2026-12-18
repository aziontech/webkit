<script setup lang="ts">
  import Button from '@aziontech/ui/button'
  import DataTable from '@aziontech/ui/data-table'
  import DataTablePagination from '@aziontech/ui/data-table-pagination'
  import FileSize from '@aziontech/ui/file-size'
  import ListState from '@aziontech/ui/list-state'
  import PropertyFilter, { type PropertyFilterQuery } from '@aziontech/ui/property-filter'
  import TableCellTime from '@aziontech/ui/table-cell-time'
  import Tag from '@aziontech/ui/tag'
  import { matchesQuery } from '@aziontech/ui/use-collection'
  import { computed, ref } from 'vue'

  import {
    formatScanScore,
    scanColumns,
    scanFilterProperties,
    scanSearchFields,
    scanSourceLabel,
    scanVerdict
  } from './dashboard-scan-results.scan-results-config'
  import { SCAN_RESULTS_COPY, type ScanResultsCopy } from './dashboard-scan-results.scan-results-copy'
  import type { ScanResultsSubmission } from './dashboard-scan-results.vue'

  export interface SubmissionsTableProps {
    /** Every submission of the period, filtered here. */
    submissions: ScanResultsSubmission[]
    /** The period is loading. */
    loading: boolean
    /** The search the table opens with. */
    defaultSearch?: string
    /** Copy that replaces the English defaults, key by key. */
    labels?: Partial<ScanResultsCopy>
  }

  const props = withDefaults(defineProps<SubmissionsTableProps>(), {
    defaultSearch: '',
    labels: () => ({})
  })

  const copy = computed<ScanResultsCopy>(() => ({ ...SCAN_RESULTS_COPY, ...props.labels }))
  const columns = computed(() => scanColumns(copy.value))
  const filterProperties = computed(() => scanFilterProperties(copy.value))

  const seedQuery = (search: string): PropertyFilterQuery => ({
    tokens: search ? [{ operator: ':', value: search }] : [],
    operation: 'and'
  })
  const query = ref<PropertyFilterQuery>(seedQuery(props.defaultSearch))

  const clearFilters = () => {
    query.value = seedQuery('')
  }

  const matchingRows = computed(() =>
    props.submissions.filter((row) =>
      matchesQuery(
        { ...row, status: row.verdict === 'pending' ? 'analyzing' : 'completed' },
        query.value,
        filterProperties.value,
        scanSearchFields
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
          :placeholder="copy.filterSubmissions"
          :aria-label="copy.filterSubmissions"
        />
      </div>
    </div>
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
        <ListState
          size="medium"
          :heading-level="3"
          :count="matchingRows.length"
          :filtered="query.tokens.length > 0"
          :no-match="copy.noMatchTitle"
          :no-match-description="copy.noMatchDescription"
        >
          <template #no-match-actions>
            <Button
              :label="copy.clearFilters"
              variant="secondary"
              size="small"
              @click="clearFilters"
            />
          </template>
        </ListState>
      </template>
      <template #cell-name="{ row }">
        <div class="flex min-w-0 items-center gap-(--spacing-xs)">
          <i
            class="az az-file shrink-0 text-body-lg text-(--text-muted)"
            aria-hidden="true"
          />
          <span class="truncate">{{ row.name }}</span>
        </div>
      </template>
      <template #cell-verdict="{ row }">
        <Tag
          :label="scanVerdict(copy, row.verdict).label"
          :severity="scanVerdict(copy, row.verdict).severity"
          size="medium"
        />
      </template>
      <template #cell-score="{ row }">
        <span class="tabular-nums">{{ formatScanScore(row.score) }}</span>
      </template>
      <template #cell-size="{ row }">
        <FileSize :bytes="row.size" />
      </template>
      <template #cell-source="{ row }">
        {{ scanSourceLabel(copy, row.source) }}
      </template>
      <template #cell-lastSeen="{ row }">
        <TableCellTime :value="row.lastSeen" />
      </template>
      <template #pagination>
        <DataTablePagination
          :page-size="10"
          :page-size-options="[10, 25, 50]"
        />
      </template>
    </DataTable>
  </div>
</template>
