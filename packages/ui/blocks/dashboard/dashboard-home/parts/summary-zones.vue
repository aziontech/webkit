<script setup lang="ts">
  import Card from '@aziontech/ui/card'
  import DataTable, { type TableColumn } from '@aziontech/ui/data-table'
  import type { DropdownMenuItemData } from '@aziontech/ui/dropdown-menu'
  import Hint from '@aziontech/ui/hint'
  import Link from '@aziontech/ui/link'
  import ResourceActions from '@aziontech/ui/resource-actions'
  import TableCellLink from '@aziontech/ui/table-cell-link'
  import TableCellStatus from '@aziontech/ui/table-cell-status'
  import TableCellTime from '@aziontech/ui/table-cell-time'
  import { computed, useId } from 'vue'

  import { HOME_COPY, type HomeCopy } from '../home-copy'
  import type { SummaryZone, SummaryZoneStatus } from '../summary-types'

  /** An action picked from a zone row's menu. */
  export type SummaryZoneAction = 'view' | 'edit' | 'delete'

  export interface SummaryZonesProps {
    /** The resources changed last. */
    zones: SummaryZone[]
    /** Builds the address of the Events page filtered to one zone; left out, the row menu has no View logs. */
    logsHref?: (zone: SummaryZone) => string
    /** Builds the address of the Metrics page filtered to one zone; left out, the row menu has no View metrics. */
    metricsHref?: (zone: SummaryZone) => string
    /** Copy that replaces the English defaults, key by key. */
    labels?: Partial<HomeCopy>
  }

  const props = withDefaults(defineProps<SummaryZonesProps>(), {
    logsHref: undefined,
    metricsHref: undefined,
    labels: () => ({})
  })

  const emit = defineEmits<{
    'row-action': [event: Event, payload: { value: SummaryZoneAction; zone: SummaryZone }]
  }>()

  const copy = computed<HomeCopy>(() => ({ ...HOME_COPY, ...props.labels }))

  const headingId = useId()

  const statusLabel = computed<Record<SummaryZoneStatus, string>>(() => ({
    active: copy.value.zoneActive,
    inactive: copy.value.zoneInactive
  }))

  const zoneColumns = computed<TableColumn[]>(() => [
    {
      id: 'name',
      accessorKey: 'name',
      header: copy.value.zoneName,
      principal: true,
      hideable: false
    },
    { id: 'domain', accessorKey: 'domain', header: copy.value.zoneDomain, grow: 2 },
    { id: 'status', accessorKey: 'status', header: copy.value.zoneStatus, minWidth: 112 },
    {
      id: 'lastModified',
      accessorKey: 'modifiedAt',
      header: copy.value.zoneLastModified,
      minWidth: 184
    },
    { id: 'actions', type: 'action', hideable: false }
  ])

  const onZoneAction = (event: Event, value: string | number, zone: SummaryZone) =>
    emit('row-action', event, { value: String(value) as SummaryZoneAction, zone })

  const rowActions = computed<DropdownMenuItemData[]>(() => [
    { value: 'view', label: copy.value.viewDetails, icon: 'az az-eye' },
    { value: 'edit', label: copy.value.edit, icon: 'az az-pencil' },
    { value: 'delete', label: copy.value.delete, icon: 'az az-trash', severity: 'danger' }
  ])
</script>

<template>
  <section
    :aria-labelledby="headingId"
    class="flex min-w-0 flex-col gap-(--layout-group-gap)"
  >
    <div class="flex items-center gap-(--spacing-xs)">
      <h2
        :id="headingId"
        class="text-title-sm text-(--text-default)"
      >
        {{ copy.summaryResources }}
      </h2>
      <Hint :content="copy.summaryResourcesHint" />
    </div>

    <Card :padded="false">
      <template #default>
        <DataTable
          :data="zones"
          :columns="zoneColumns"
          row-key="id"
          density="compact"
          stackable
          :bordered="false"
        >
          <template #cell-domain="{ row }">
            <TableCellLink
              :label="row.domain"
              :href="`https://${row.domain}`"
              copyable
            />
          </template>
          <template #cell-status="{ value }">
            <TableCellStatus
              :label="statusLabel[value as SummaryZoneStatus]"
              :severity="value === 'active' ? 'success' : 'neutral'"
            />
          </template>
          <template #cell-lastModified="{ row }">
            <TableCellTime
              :value="row.modifiedAt"
              :author="row.author"
            />
          </template>
          <template #cell-actions="{ row }">
            <ResourceActions
              :name="row.name"
              :items="rowActions"
              :logs-href="logsHref?.(row)"
              :metrics-href="metricsHref?.(row)"
              @select="(event, value) => onZoneAction(event, value, row)"
            />
          </template>
        </DataTable>
      </template>
      <template #footer>
        <Link
          :label="copy.viewAllZones"
          size="medium"
          href="/dns-zones"
        />
      </template>
    </Card>
  </section>
</template>
