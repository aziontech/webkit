<script setup lang="ts">
  import DataTable, { type TableColumn } from '@aziontech/ui/data-table'
  import EmptyState from '@aziontech/ui/empty-state'
  import Meter from '@aziontech/ui/meter'
  import TableCellCategory from '@aziontech/ui/table-cell-category'
  import Tag from '@aziontech/ui/tag'
  import { useLocale } from '@aziontech/ui/use-locale'
  import { computed } from 'vue'

  import { BREAKDOWN_COPY, type BreakdownCopy } from './dashboard-breakdown.breakdown-copy'
  import type { BreakdownDashboardContributor } from './dashboard-breakdown.vue'

  export interface ContributorsTableProps {
    /** The resources that cost the most this month. */
    contributors: BreakdownDashboardContributor[]
    /** The rows are loading. */
    loading: boolean
    /** Copy that replaces the English defaults, key by key. */
    labels?: Partial<BreakdownCopy>
  }

  const props = withDefaults(defineProps<ContributorsTableProps>(), { labels: () => ({}) })

  const copy = computed<BreakdownCopy>(() => ({ ...BREAKDOWN_COPY, ...props.labels }))

  const contributorColumns = computed<TableColumn[]>(() => [
    {
      accessorKey: 'rank',
      header: copy.value.rankColumn,
      align: 'start',
      sortable: true,
      minWidth: 96
    },
    {
      accessorKey: 'name',
      header: copy.value.nameColumn,
      align: 'start',
      sortable: true,
      principal: true,
      grow: 2
    },
    {
      accessorKey: 'category',
      header: copy.value.categoryColumn,
      align: 'start',
      sortable: true,
      minWidth: 120
    },
    {
      accessorKey: 'amount',
      header: copy.value.amountColumn,
      align: 'end',
      sortable: true,
      minWidth: 104
    },
    {
      accessorKey: 'share',
      header: copy.value.shareColumn,
      align: 'start',
      sortable: true,
      minWidth: 160
    },
    {
      accessorKey: 'change',
      header: copy.value.changeColumn,
      align: 'end',
      sortable: true,
      minWidth: 104
    }
  ])

  const { formatNumber } = useLocale()
  const fixed = (value: number, digits: number) =>
    formatNumber(value, { minimumFractionDigits: digits, maximumFractionDigits: digits })

  const formatters = {
    amount: (value: number) =>
      formatNumber(value, { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }),
    share: (value: number) => `${fixed(value, 1)}%`,
    change: (value: number) => `${value > 0 ? '+' : ''}${fixed(value, 1)}%`
  }
</script>

<template>
  <DataTable
    :data="contributors"
    :columns="contributorColumns"
    row-key="id"
    sortable
    density="compact"
    stackable
    bordered
    :loading="loading"
  >
    <template #empty>
      <EmptyState
        size="small"
        icon="az az-chart-bar"
        :title="copy.noSpendInRange"
        :description="copy.noSpendInRangeDescription"
      />
    </template>

    <template #cell-rank="{ row }">
      <span class="tabular-nums text-(--text-muted)"><bdi>{{ row.rank }}</bdi></span>
    </template>

    <template #cell-name="{ row }">
      <div class="flex min-w-0 items-center gap-(--spacing-xs)">
        <i
          :class="row.icon"
          class="shrink-0 text-body-lg text-(--text-muted)"
          aria-hidden="true"
        />
        <span class="truncate">{{ row.name }}</span>
      </div>
    </template>

    <template #cell-category="{ row }">
      <TableCellCategory :label="row.category" />
    </template>

    <template #cell-amount="{ row }">
      <span class="tabular-nums"><bdi>{{ formatters.amount(row.amount) }}</bdi></span>
    </template>

    <template #cell-share="{ row }">
      <div class="flex w-full min-w-0 items-center gap-(--spacing-sm)">
        <div class="w-16 shrink-0">
          <Meter
            :value="row.share"
            :format-value="formatters.share"
            :aria-label="copy.shareOfTotal(row.name)"
          />
        </div>
        <span class="tabular-nums"><bdi>{{ formatters.share(row.share) }}</bdi></span>
      </div>
    </template>

    <template #cell-change="{ row }">
      <Tag
        :label="formatters.change(row.change)"
        :severity="row.change > 0 ? 'danger' : row.change < 0 ? 'success' : 'neutral'"
        :icon="
          row.change > 0
            ? 'az az-arrow-up-right rtl:-scale-x-100'
            : row.change < 0
              ? 'az az-arrow-down-right'
              : 'az az-minus'
        "
        size="small"
      />
    </template>
  </DataTable>
</template>
