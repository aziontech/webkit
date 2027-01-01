<script setup lang="ts">
  import Card from '@aziontech/ui/card'
  import DataTable from '@aziontech/ui/data-table'
  import DataTablePagination from '@aziontech/ui/data-table-pagination'
  import TableCellStatus from '@aziontech/ui/table-cell-status'
  import type { TagSeverity } from '@aziontech/ui/tag'
  import type {
    CollectionPaginationProps,
    CollectionTableProps
  } from '@aziontech/ui/use-collection'
  import { useLocale } from '@aziontech/ui/use-locale'
  import { computed } from 'vue'

  import { CARD_COPY, type CardCopy } from './view-card.card-copy'
  import type { CardViewColumn } from './view-card.use-view-card'
  import type { CardViewApplication, CardViewApplicationStatus } from './view-card.vue'
  import ApplicationActions from './view-card-application-actions.vue'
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
    /** Builds the address of the Events page filtered to one application; left out, the row menu has no View logs. */
    logsHref?: (application: CardViewApplication) => string
    /** Builds the address of the Metrics page filtered to one application; left out, the row menu has no View metrics. */
    metricsHref?: (application: CardViewApplication) => string
    /** Copy that replaces the English defaults, key by key. */
    labels?: Partial<CardCopy>
  }

  const props = withDefaults(defineProps<ApplicationTableProps>(), {
    loading: false,
    applicationHref: undefined,
    logsHref: undefined,
    metricsHref: undefined,
    labels: () => ({})
  })

  defineSlots<{
    /** Shown when a filter matches no application. */
    empty(): unknown
  }>()

  const copy = computed<CardCopy>(() => ({ ...CARD_COPY, ...props.labels }))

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
        :aria-label="copy.listAriaLabel"
      >
        <template #cell-name="{ row }">
          <ApplicationName
            :name="row.name"
            :framework="row.framework"
            :framework-label="copy.frameworkName(row.framework ?? '')"
            :href="applicationHref?.(row)"
          />
        </template>
        <template #cell-status="{ row }">
          <TableCellStatus
            :label="copy.statusLabel(row.status)"
            :severity="severityOf(row.status)"
          />
        </template>
        <template #cell-domain="{ row }">
          <bdi class="truncate">{{ row.domain }}</bdi>
        </template>
        <template #cell-requests="{ row }">
          <span class="tabular-nums"
            ><bdi>{{ formatNumber(row.requests, { notation: 'compact' }) }}</bdi></span
          >
        </template>
        <template #cell-actions="{ row }">
          <ApplicationActions
            :name="row.name"
            :href="applicationHref?.(row)"
            :logs-href="logsHref?.(row)"
            :metrics-href="metricsHref?.(row)"
            :labels="labels"
          />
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
