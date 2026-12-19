<script setup lang="ts">
  import DataTable, { type TableColumn } from '@aziontech/ui/data-table'
  import DataTableEmpty from '@aziontech/ui/data-table-empty'
  import DataTablePagination from '@aziontech/ui/data-table-pagination'
  import SeverityTag from '@aziontech/ui/severity-tag'
  import TableCellStatus from '@aziontech/ui/table-cell-status'
  import TableCellTime from '@aziontech/ui/table-cell-time'
  import type { TagSeverity } from '@aziontech/ui/tag'
  import { computed } from 'vue'

  import { ALERTS_COPY, type AlertsCopy } from './dashboard-alerts.alerts-copy'
  import type { AlertsDashboardAlert, AlertsDashboardAlertStatus } from './dashboard-alerts.vue'

  export interface OpenAlertTableProps {
    /** Every open alert, most severe first. */
    alerts: AlertsDashboardAlert[]
    /** The period is loading. */
    loading?: boolean
    /** Copy that replaces the English defaults, key by key. */
    labels?: Partial<AlertsCopy>
  }

  const props = withDefaults(defineProps<OpenAlertTableProps>(), {
    loading: false,
    labels: () => ({})
  })

  const copy = computed<AlertsCopy>(() => ({ ...ALERTS_COPY, ...props.labels }))

  const alertColumns = computed<TableColumn[]>(() => [
    {
      accessorKey: 'rank',
      id: 'severity',
      header: copy.value.severityColumn,
      align: 'start',
      sortable: true,
      minWidth: 120
    },
    {
      accessorKey: 'title',
      header: copy.value.alertColumn,
      align: 'start',
      principal: true,
      grow: 2
    },
    {
      accessorKey: 'entity',
      header: copy.value.entityColumn,
      align: 'start',
      minWidth: 160
    },
    {
      accessorKey: 'opened',
      header: copy.value.openedColumn,
      align: 'start',
      minWidth: 136
    },
    {
      accessorKey: 'status',
      header: copy.value.statusColumn,
      align: 'start',
      minWidth: 128
    }
  ])

  const statusSeverity: Record<AlertsDashboardAlertStatus, TagSeverity> = {
    open: 'neutral',
    investigating: 'info'
  }

  const statusLabel = computed<Record<AlertsDashboardAlertStatus, string>>(() => ({
    open: copy.value.statusOpen,
    investigating: copy.value.statusInvestigating
  }))
</script>

<template>
  <DataTable
    :data="alerts"
    :columns="alertColumns"
    row-key="id"
    sortable
    density="compact"
    stackable
    bordered
    :loading="loading"
  >
    <template #cell-severity="{ row }">
      <SeverityTag
        :severity="row.level"
        size="small"
      />
    </template>
    <template #cell-opened="{ row }">
      <TableCellTime :value="row.opened" />
    </template>
    <template #cell-status="{ row }">
      <TableCellStatus
        :label="statusLabel[row.status]"
        :severity="statusSeverity[row.status]"
      />
    </template>
    <template
      v-if="alerts.length"
      #pagination
    >
      <DataTablePagination
        :page-size="10"
        :page-size-options="[10, 25, 50]"
      />
    </template>
    <template #empty>
      <DataTableEmpty
        :empty-title="copy.noOpenAlertsTitle"
        :empty-description="copy.noOpenAlertsDescription"
      />
    </template>
  </DataTable>
</template>
