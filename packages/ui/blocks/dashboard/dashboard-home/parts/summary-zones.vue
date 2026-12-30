<script setup lang="ts">
  import Card from '@aziontech/ui/card'
  import DataTable, { type TableColumn } from '@aziontech/ui/data-table'
  import DropdownMenuGroup from '@aziontech/ui/dropdown-menu-group'
  import DropdownMenuItem from '@aziontech/ui/dropdown-menu-item'
  import Hint from '@aziontech/ui/hint'
  import Link from '@aziontech/ui/link'
  import TableCellActions from '@aziontech/ui/table-cell-actions'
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
    /** Builds the address of the Events page filtered to one zone; left out, the row menu has no View in Events. */
    eventsHref?: (zone: SummaryZone) => string
    /** Copy that replaces the English defaults, key by key. */
    labels?: Partial<HomeCopy>
  }

  const props = withDefaults(defineProps<SummaryZonesProps>(), {
    eventsHref: undefined,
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
            <TableCellActions
              :name="row.name"
              @select="(event, value) => onZoneAction(event, value, row)"
            >
              <DropdownMenuGroup>
                <DropdownMenuItem
                  value="view"
                  :label="copy.viewDetails"
                >
                  <template #leading
                    ><i
                      class="az az-eye"
                      aria-hidden="true"
                  /></template>
                </DropdownMenuItem>
                <DropdownMenuItem
                  value="edit"
                  :label="copy.edit"
                >
                  <template #leading
                    ><i
                      class="az az-pencil"
                      aria-hidden="true"
                  /></template>
                </DropdownMenuItem>
                <DropdownMenuItem
                  v-if="eventsHref"
                  value="events"
                  :label="copy.viewInEvents"
                  :href="eventsHref(row)"
                >
                  <template #leading
                    ><i
                      class="az az-real-time-events"
                      aria-hidden="true"
                  /></template>
                </DropdownMenuItem>
              </DropdownMenuGroup>
              <DropdownMenuGroup>
                <DropdownMenuItem
                  value="delete"
                  :label="copy.delete"
                  severity="danger"
                >
                  <template #leading
                    ><i
                      class="az az-trash"
                      aria-hidden="true"
                  /></template>
                </DropdownMenuItem>
              </DropdownMenuGroup>
            </TableCellActions>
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
