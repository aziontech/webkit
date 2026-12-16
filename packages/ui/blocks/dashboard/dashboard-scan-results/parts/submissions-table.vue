<script setup lang="ts">
  import Button from '@aziontech/ui/button'
  import DataTable from '@aziontech/ui/data-table'
  import DataTablePagination from '@aziontech/ui/data-table-pagination'
  import FileSize from '@aziontech/ui/file-size'
  import Input from '@aziontech/ui/input'
  import ListState from '@aziontech/ui/list-state'
  import TableCellStatus from '@aziontech/ui/table-cell-status'
  import TableCellTime from '@aziontech/ui/table-cell-time'
  import { matchesText } from '@aziontech/ui/use-collection'
  import { computed, ref } from 'vue'

  import type { ScanResultsSubmission } from '../dashboard-scan-results.vue'
  import {
    formatScanScore,
    scanColumns,
    scanSourceLabel,
    scanSourceOptions,
    scanStatusOptions,
    scanVerdict,
    scanVerdictOptions
  } from '../scan-results-config'
  import { SCAN_RESULTS_COPY, type ScanResultsCopy } from '../scan-results-copy'
  import FilterSelect from './filter-select.vue'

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

  const search = ref(props.defaultSearch)
  const status = ref('all')
  const verdict = ref('all')
  const source = ref('all')

  const clearFilters = () => {
    search.value = ''
    status.value = 'all'
    verdict.value = 'all'
    source.value = 'all'
  }

  const filtersActive = computed(
    () =>
      search.value.trim() !== '' ||
      status.value !== 'all' ||
      verdict.value !== 'all' ||
      source.value !== 'all'
  )

  const rows = computed(() =>
    props.submissions.filter(
      (row) =>
        (status.value === 'all' ||
          (status.value === 'analyzing') === (row.verdict === 'pending')) &&
        (verdict.value === 'all' || row.verdict === verdict.value) &&
        (source.value === 'all' || row.source === source.value)
    )
  )
  const matchingRows = computed(() =>
    rows.value.filter((row) =>
      matchesText(
        row,
        search.value,
        columns.value.flatMap((column) => column.accessorKey ?? [])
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
          :placeholder="copy.search"
          :aria-label="copy.search"
        >
          <template #leading>
            <i
              class="az az-search"
              aria-hidden="true"
            />
          </template>
        </Input>
      </div>
      <FilterSelect
        v-model="status"
        :label="copy.statusFilter"
        :options="scanStatusOptions(copy)"
      />
      <FilterSelect
        v-model="verdict"
        :label="copy.verdictFilter"
        :options="scanVerdictOptions(copy)"
      />
      <FilterSelect
        v-model="source"
        :label="copy.sourceFilter"
        :options="scanSourceOptions(copy)"
      />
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
          :count="matchingRows.length"
          :filtered="filtersActive"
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
        <TableCellStatus
          :label="scanVerdict(copy, row.verdict).label"
          :severity="scanVerdict(copy, row.verdict).severity"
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
