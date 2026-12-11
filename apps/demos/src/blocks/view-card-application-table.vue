<script setup lang="ts">
  import Card from '@aziontech/ui/card'
  import DataTable from '@aziontech/ui/data-table'
  import DataTablePagination from '@aziontech/ui/data-table-pagination'
  import StatusIndicator from '@aziontech/ui/status-indicator'
  import type { TagSeverity } from '@aziontech/ui/tag'
  import type {
    CollectionPaginationProps,
    CollectionTableProps
  } from '@aziontech/ui/use-collection'
  import { useLocale } from '@aziontech/ui/use-locale'

  import type { CardViewColumn } from './view-card.use-view-card'
  import type { CardViewApplication, CardViewApplicationStatus } from './view-card.vue'
  import ApplicationName from './view-card-application-name.vue'

  export interface ApplicationTableProps {
    /** The collection's table binding. */
    tableProps: CollectionTableProps<CardViewApplication, CardViewColumn>
    /** The collection's pagination binding. */
    paginationProps: CollectionPaginationProps
    /** A request is in flight. */
    loading?: boolean
    /** Builds the address of an application's page; left out, the name is plain text. */
    applicationHref?: (application: CardViewApplication) => string
  }

  withDefaults(defineProps<ApplicationTableProps>(), {
    loading: false,
    applicationHref: undefined
  })

  defineSlots<{
    /** Shown when a filter matches no application. */
    empty(): unknown
  }>()

  const { formatNumber } = useLocale()

  const severityOf = (value: CardViewApplicationStatus): TagSeverity =>
    value === 'Active' ? 'success' : value === 'Degraded' ? 'warning' : 'neutral'
</script>

<template>
  <Card :padded="false">
    <template #default>
      <DataTable
        v-bind="tableProps"
        :loading="loading"
        :bordered="false"
        aria-label="Applications"
      >
        <template #cell-name="{ row }">
          <ApplicationName
            :name="row.name"
            :framework="row.framework"
            :href="applicationHref?.(row)"
          />
        </template>
        <template #cell-status="{ row }">
          <StatusIndicator
            :label="row.status"
            :severity="severityOf(row.status)"
          />
        </template>
        <template #cell-domain="{ row }">
          <bdi class="truncate">{{ row.domain }}</bdi>
        </template>
        <template #cell-requests="{ row }">
          <span class="tabular-nums">{{
            formatNumber(row.requests, { notation: 'compact' })
          }}</span>
        </template>
        <template #empty>
          <slot name="empty" />
        </template>
        <template #pagination>
          <DataTablePagination
            v-bind="paginationProps"
            manual
          />
        </template>
      </DataTable>
    </template>
  </Card>
</template>
