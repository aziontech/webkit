<script setup lang="ts">
  import Button from '@aziontech/ui/button'
  import DataTable from '@aziontech/ui/data-table'
  import DataTablePagination from '@aziontech/ui/data-table-pagination'
  import EmptyState from '@aziontech/ui/empty-state'
  import PropertyFilter, { type PropertyFilterQuery } from '@aziontech/ui/property-filter'
  import Tag from '@aziontech/ui/tag'
  import { matchesQuery } from '@aziontech/ui/use-collection'
  import { useLocale } from '@aziontech/ui/use-locale'
  import { computed, ref } from 'vue'

  import {
    formatScanScore,
    formatScanSize,
    scanColumns,
    scanFilterProperties,
    scanSearchFields,
    scanSourceLabels,
    scanVerdicts
  } from './dashboard-scan-results.scan-results-config'
  import type { ScanResultsSubmission } from './dashboard-scan-results.vue'

  export interface SubmissionsTableProps {
    /** Every submission of the period, filtered here. */
    submissions: ScanResultsSubmission[]
    /** The period is loading. */
    loading: boolean
    /** The search the table opens with. */
    defaultSearch?: string
  }

  const props = withDefaults(defineProps<SubmissionsTableProps>(), { defaultSearch: '' })

  const { formatNumber } = useLocale()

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
        scanFilterProperties,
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
          :properties="scanFilterProperties"
          :total-count="matchingRows.length"
          :show-clear="loading || matchingRows.length > 0"
          placeholder="Filter submissions"
          aria-label="Filter submissions"
        />
      </div>
    </div>
    <DataTable
      :data="matchingRows"
      :columns="scanColumns"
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
          title="No matching items"
          description="Change or clear the filters."
        >
          <template #actions>
            <Button
              label="Clear filters"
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
        <Tag
          :label="scanVerdicts[row.verdict].label"
          :severity="scanVerdicts[row.verdict].severity"
          size="medium"
        />
      </template>
      <template #cell-score="{ row }">
        <span class="tabular-nums">{{ formatScanScore(row.score) }}</span>
      </template>
      <template #cell-size="{ row }">
        <span class="tabular-nums">{{ formatScanSize(row.size, formatNumber) }}</span>
      </template>
      <template #cell-source="{ row }">
        {{ scanSourceLabels[row.source] }}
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
