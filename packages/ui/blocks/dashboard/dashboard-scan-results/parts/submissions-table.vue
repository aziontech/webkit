<script setup lang="ts">
  import Button from '@aziontech/ui/button'
  import DataTable from '@aziontech/ui/data-table'
  import DataTablePagination from '@aziontech/ui/data-table-pagination'
  import EmptyState from '@aziontech/ui/empty-state'
  import Input from '@aziontech/ui/input'
  import TableCellStatus from '@aziontech/ui/table-cell-status'
  import { matchesText } from '@aziontech/ui/use-collection'
  import { useLocale } from '@aziontech/ui/use-locale'
  import { computed, ref } from 'vue'

  import type { ScanResultsSubmission } from '../dashboard-scan-results.vue'
  import {
    formatScanScore,
    formatScanSize,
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

  const { formatNumber } = useLocale()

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
        <EmptyState
          :heading-level="3"
          size="small"
          icon="az az-search"
          :title="copy.noMatchTitle"
          :description="copy.noMatchDescription"
        >
          <template #actions>
            <Button
              :label="copy.clearFilters"
              variant="outline"
              size="small"
              @click="clearFilters"
            />
          </template>
        </EmptyState>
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
        <span class="tabular-nums">{{ formatScanSize(row.size, formatNumber) }}</span>
      </template>
      <template #cell-source="{ row }">
        {{ scanSourceLabel(copy, row.source) }}
      </template>
      <template #cell-lastSeen="{ row }">
        <time
          class="tabular-nums"
          :datetime="row.lastSeen"
          >{{ row.lastSeen }}</time
        >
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
