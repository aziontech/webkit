<script setup lang="ts">
  import Button from '@aziontech/ui/button'
  import DataTable, { type TableColumn } from '@aziontech/ui/data-table'
  import DataTableEmpty from '@aziontech/ui/data-table-empty'
  import DataTablePagination from '@aziontech/ui/data-table-pagination'
  import ListState from '@aziontech/ui/list-state'
  import PropertyFilter, {
    type FilteringProperty,
    type PropertyFilterQuery
  } from '@aziontech/ui/property-filter'
  import SeverityTag from '@aziontech/ui/severity-tag'
  import TableCellStatus from '@aziontech/ui/table-cell-status'
  import TableCellTime from '@aziontech/ui/table-cell-time'
  import type { TagSeverity } from '@aziontech/ui/tag'
  import { matchesQuery } from '@aziontech/ui/use-collection'
  import { computed } from 'vue'

  import { ALERTS_COPY, type AlertsCopy } from './dashboard-alerts.alerts-copy'
  import type { AlertsDashboardAlert, AlertsDashboardAlertStatus } from './dashboard-alerts.vue'

  export interface OpenAlertTableProps {
    /** Every open alert, most severe first. */
    alerts: AlertsDashboardAlert[]
    /** Shows the filter above the table. */
    filterable?: boolean
    /** The period is loading. */
    loading?: boolean
    /** Copy that replaces the English defaults, key by key. */
    labels?: Partial<AlertsCopy>
  }

  const props = withDefaults(defineProps<OpenAlertTableProps>(), {
    filterable: false,
    loading: false,
    labels: () => ({})
  })

  const query = defineModel<PropertyFilterQuery>('query', {
    default: () => ({ tokens: [], operation: 'and' })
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

  const valuesOf = (key: 'title' | 'entity') =>
    [...new Set(props.alerts.map((alert) => alert[key]))]
      .sort((first, second) => first.localeCompare(second))
      .map((value) => ({ value }))

  const filterProperties = computed<FilteringProperty[]>(() => [
    {
      key: 'level',
      label: copy.value.severityColumn,
      operators: ['=', '!='],
      options: [
        { value: 'critical', label: copy.value.severityCritical },
        { value: 'high', label: copy.value.severityHigh },
        { value: 'medium', label: copy.value.severityMedium },
        { value: 'low', label: copy.value.severityLow },
        { value: 'info', label: copy.value.severityInfo }
      ]
    },
    { key: 'title', label: copy.value.alertColumn, options: valuesOf('title') },
    { key: 'entity', label: copy.value.entityColumn, options: valuesOf('entity') },
    {
      key: 'status',
      label: copy.value.statusColumn,
      operators: ['=', '!='],
      options: [
        { value: 'open', label: copy.value.statusOpen },
        { value: 'investigating', label: copy.value.statusInvestigating }
      ]
    }
  ])

  const matchingAlerts = computed(() =>
    props.filterable
      ? props.alerts.filter((alert) =>
          matchesQuery(alert, query.value, filterProperties.value, ['title', 'entity'])
        )
      : props.alerts
  )

  const clearFilters = () => {
    query.value = { tokens: [], operation: 'and' }
  }
</script>

<template>
  <div class="flex min-w-0 flex-col gap-(--spacing-sm)">
    <PropertyFilter
      v-if="filterable"
      v-model:query="query"
      :properties="filterProperties"
      :total-count="matchingAlerts.length"
      :show-clear="loading || matchingAlerts.length > 0"
      :placeholder="copy.filterAlerts"
      :aria-label="copy.filterAlerts"
    />
    <DataTable
      :data="matchingAlerts"
      :columns="alertColumns"
      row-key="id"
      sortable
      density="compact"
      stackable
      bordered
      :loading="loading"
      :aria-label="copy.openAlerts"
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
        v-if="matchingAlerts.length"
        #pagination
      >
        <DataTablePagination
          :page-size="10"
          :page-size-options="[10, 25, 50]"
        />
      </template>
      <template #empty>
        <ListState
          v-if="alerts.length"
          size="medium"
          :count="matchingAlerts.length"
          filtered
          :no-match="copy.noMatchingAlerts"
          :no-match-description="copy.noMatchingAlertsDescription"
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
        <DataTableEmpty
          v-else
          :empty-title="copy.noOpenAlertsTitle"
          :empty-description="copy.noOpenAlertsDescription"
        />
      </template>
    </DataTable>
  </div>
</template>
