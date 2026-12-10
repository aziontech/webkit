<script setup lang="ts">
  import DataTable, { type TableColumn } from '@aziontech/ui/data-table'
  import EmptyState from '@aziontech/ui/empty-state'
  import SeverityTag from '@aziontech/ui/severity-tag'
  import TableCellCategory from '@aziontech/ui/table-cell-category'
  import { computed } from 'vue'

  import { ALERTS_COPY, type AlertsCopy } from '../alerts-copy'
  import type { AlertsDashboardEntity } from '../dashboard-alerts.vue'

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

  const rows = computed<AlertsDashboardEntity[]>(() =>
    props.loading && !props.entities.length
      ? Array.from({ length: TOP_ENTITIES }, (_, index) => ({
          id: `loading-${index}`,
          name: '',
          type: '',
          score: 0,
          level: 'info',
          alerts: 0
        }))
      : props.entities.slice(0, TOP_ENTITIES)
  )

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
      minWidth: 104
    }
  ])
</script>

<template>
  <DataTable
    v-if="loading || entities.length"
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
    <template #cell-type="{ row }">
      <TableCellCategory :label="row.type" />
    </template>
    <template #cell-score="{ row }">
      <div class="flex min-w-0 items-center gap-(--spacing-sm)">
        <span class="w-8 shrink-0 text-end tabular-nums">{{ row.score }}</span>
        <SeverityTag
          :severity="row.level"
          size="small"
        />
      </div>
    </template>
    <template #cell-alerts="{ row }">
      <span class="tabular-nums">{{ row.alerts }}</span>
    </template>
  </DataTable>
  <EmptyState
    v-else
    size="small"
    icon="az az-users"
    :title="copy.noEntitiesTitle"
    :description="copy.noEntitiesDescription"
  />
</template>
