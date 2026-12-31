<script setup lang="ts">
  import Button from '@aziontech/ui/button'
  import DataTable, {
    type DropdownMenuItemValue,
    type TableColumn,
    type TableExposed
  } from '@aziontech/ui/data-table'
  import DataTablePagination from '@aziontech/ui/data-table-pagination'
  import type { DropdownMenuItemData } from '@aziontech/ui/dropdown-menu'
  import ListState from '@aziontech/ui/list-state'
  import ResourceActions from '@aziontech/ui/resource-actions'
  import StatusIndicator from '@aziontech/ui/status-indicator'
  import TableCellCategory from '@aziontech/ui/table-cell-category'
  import TableCellId from '@aziontech/ui/table-cell-id'
  import TableCellLink from '@aziontech/ui/table-cell-link'
  import TableCellTime from '@aziontech/ui/table-cell-time'
  import Tag from '@aziontech/ui/tag'
  import type {
    CollectionPaginationProps,
    CollectionTableProps
  } from '@aziontech/ui/use-collection'
  import { computed, ref } from 'vue'

  import {
    type Deployment,
    DEPLOYMENT_STATUS,
    deploymentStatusLabel,
    promoteBlockedReason
  } from './view-table.deployments'
  import { TABLE_COPY, type TableCopy } from './view-table.table-copy'

  const props = withDefaults(
    defineProps<{
      tableProps: CollectionTableProps<Deployment, TableColumn>
      paginationProps: CollectionPaginationProps
      loading: boolean
      /** A search or filter narrows the rows, so an empty table reads as no match. */
      filtered?: boolean
      /** Builds the address of the Events page filtered to one deployment; left out, the row menu has no View in Events. */
      eventsHref?: (deployment: Deployment) => string
      /** Copy that replaces the English defaults, key by key. */
      labels?: Partial<TableCopy>
    }>(),
    { filtered: false, eventsHref: undefined, labels: () => ({}) }
  )

  const emit = defineEmits<{
    open: [event: MouseEvent | KeyboardEvent, row: Deployment]
    action: [event: Event, payload: { value: DropdownMenuItemValue; row: Deployment }]
    'clear-filters': [event: MouseEvent]
  }>()

  const copy = computed<TableCopy>(() => ({ ...TABLE_COPY, ...props.labels }))

  const tableEl = ref<TableExposed<Deployment> | null>(null)

  defineExpose({
    exportCsv: (filename: string) => tableEl.value?.exportCsv({ filename })
  })

  const actionsOf = (row: Deployment): DropdownMenuItemData[] => {
    const blocked = promoteBlockedReason(copy.value, row)
    return [
      { value: 'view', label: copy.value.viewDetails, icon: 'az az-eye' },
      { value: 'redeploy', label: copy.value.redeploy, icon: 'az az-refresh' },
      {
        value: 'promote',
        label: copy.value.promoteToProduction,
        icon: 'az az-circle-arrow-up',
        disabled: blocked !== '',
        disabledReason: blocked
      }
    ]
  }
</script>

<template>
  <DataTable
    ref="tableEl"
    v-bind="tableProps"
    :loading="loading"
    sortable
    :bordered="false"
    @row-click="(event, row) => emit('open', event, row)"
  >
    <template #cell-version="{ row }">
      <span class="flex min-w-0 flex-wrap items-center gap-(--spacing-2xs)">
        <span
          data-testid="deployment-version"
          class="shrink-0 tabular-nums text-body-sm text-(--text-default)"
        >
          <bdi>{{ row.version }}</bdi>
        </span>
        <Tag
          v-if="row.current"
          :label="copy.current"
          severity="info"
          size="small"
          icon="az az-circle-arrow-up"
          class="shrink-0"
        />
      </span>
    </template>
    <template #cell-id="{ value }">
      <TableCellId
        :value="value"
        :resource="copy.deploymentNoun"
      />
    </template>
    <template #cell-status="{ row }">
      <span class="flex min-w-0 items-center gap-(--spacing-xs)">
        <StatusIndicator
          :severity="DEPLOYMENT_STATUS[row.status].severity"
          :loading="DEPLOYMENT_STATUS[row.status].loading"
          :label="deploymentStatusLabel(copy, row.status)"
        />
        <span
          v-if="row.duration"
          class="shrink-0 tabular-nums text-body-xs text-(--text-muted)"
        >
          <bdi>{{ row.duration }}</bdi>
        </span>
      </span>
    </template>
    <template #cell-project="{ row }">
      <TableCellLink
        :label="row.project"
        :to="`/projects/${row.projectId}`"
        :destination="copy.projectDestination"
        icon="az az-box"
      />
    </template>
    <template #cell-environment="{ value }">
      <TableCellCategory :label="value" />
    </template>
    <template #cell-deployedAt="{ row }">
      <TableCellTime
        :value="row.deployedAt"
        :author="row.author"
      />
    </template>
    <template #cell-actions="{ row }">
      <ResourceActions
        :name="row.version"
        :items="actionsOf(row)"
        :events-href="eventsHref?.(row)"
        @select="(event, value) => emit('action', event, { value, row })"
      />
    </template>
    <template #empty>
      <ListState
        size="medium"
        :count="tableProps.data.length"
        :filtered="filtered"
        :no-match="copy.deploymentsNoMatchTitle"
        :no-match-description="copy.deploymentsNoMatchDescription"
      >
        <template #no-match-actions>
          <Button
            :label="copy.clearFilters"
            variant="secondary"
            size="small"
            @click="(event: MouseEvent) => emit('clear-filters', event)"
          />
        </template>
      </ListState>
    </template>
    <template #pagination>
      <DataTablePagination
        v-bind="paginationProps"
        manual
      />
    </template>
  </DataTable>
</template>
