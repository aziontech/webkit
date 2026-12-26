<script setup lang="ts">
  import DataTable, { type TableColumn } from '@aziontech/ui/data-table'
  import DataTableEmpty from '@aziontech/ui/data-table-empty'
  import DataTableSkeleton from '@aziontech/ui/data-table-skeleton'
  import SeverityTag from '@aziontech/ui/severity-tag'
  import TableCellCategory from '@aziontech/ui/table-cell-category'
  import { computed } from 'vue'

  import { ALERTS_COPY, type AlertsCopy } from './dashboard-alerts.alerts-copy'
  import type { AlertsDashboardEntity } from './dashboard-alerts.vue'

  export interface EntityTableProps {
    /** The entities with the highest risk score; the first six show. */
    entities: AlertsDashboardEntity[]
    /** The period is loading. */
    loading?: boolean
    /** Copy that replaces the English defaults, key by key. */
    labels?: Partial<AlertsCopy>
  }

  const props = withDefaults(defineProps<EntityTableProps>(), {
    loading: false,
    labels: () => ({})
  })

  const TOP_ENTITIES = 6

  const copy = computed<AlertsCopy>(() => ({ ...ALERTS_COPY, ...props.labels }))

  const rows = computed<AlertsDashboardEntity[]>(() => props.entities.slice(0, TOP_ENTITIES))

  const entityColumns = computed<TableColumn[]>(() => [
    {
      accessorKey: 'name',
      header: copy.value.entityColumn,
      align: 'start',
      principal: true,
      grow: 2
    },
    {
      accessorKey: 'type',
      header: copy.value.typeColumn,
      align: 'start',
      minWidth: 136
    },
    {
      accessorKey: 'score',
      header: copy.value.riskScoreColumn,
      align: 'start',
      sortable: true,
      minWidth: 160
    },
    {
      accessorKey: 'alerts',
      header: copy.value.openAlertsColumn,
      align: 'end',
      sortable: true,
      minWidth: 136
    }
  ])
</script>

<template>
  <DataTable
    :data="rows"
    :columns="entityColumns"
    :aria-label="copy.highestRisk"
    row-key="id"
    sortable
    density="compact"
    stackable
    bordered
    :loading="loading"
  >
    <template #loading>
      <DataTableSkeleton :rows="TOP_ENTITIES" />
    </template>
    <template #cell-type="{ row }">
      <TableCellCategory :label="row.type" />
    </template>
    <template #cell-score="{ row }">
      <div class="flex min-w-0 items-center gap-(--spacing-sm)">
        <span class="w-8 shrink-0 text-end tabular-nums"><bdi>{{ row.score }}</bdi></span>
        <SeverityTag
          :severity="row.level"
          size="small"
        />
      </div>
    </template>
    <template #cell-alerts="{ row }">
      <span class="tabular-nums"><bdi>{{ row.alerts }}</bdi></span>
    </template>
    <template #empty>
      <DataTableEmpty
        :empty-title="copy.noEntitiesTitle"
        :empty-description="copy.noEntitiesDescription"
      />
    </template>
  </DataTable>
</template>
