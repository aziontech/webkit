<script setup lang="ts">
  import Card from '@aziontech/ui/card'
  import DataTable, { type TableColumn } from '@aziontech/ui/data-table'
  import DropdownMenuGroup from '@aziontech/ui/dropdown-menu-group'
  import DropdownMenuItem from '@aziontech/ui/dropdown-menu-item'
  import Hint from '@aziontech/ui/hint'
  import Link from '@aziontech/ui/link'
  import TableCellActions from '@aziontech/ui/table-cell-actions'
  import TableCellLink from '@aziontech/ui/table-cell-link'
  import TableCellTime from '@aziontech/ui/table-cell-time'
  import Tag from '@aziontech/ui/tag'
  import { toast } from '@aziontech/ui/toast'
  import { computed } from 'vue'

  import { HOME_COPY, type HomeCopy } from '../home-copy'
  import { sampleSummaryZones, type SummaryZone } from '../sample'

  export interface SummaryZonesProps {
    /** Copy that replaces the English defaults, key by key. */
    labels?: Partial<HomeCopy>
  }

  const props = withDefaults(defineProps<SummaryZonesProps>(), {
    labels: () => ({})
  })

  const copy = computed<HomeCopy>(() => ({ ...HOME_COPY, ...props.labels }))

  const zones = sampleSummaryZones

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

  const onZoneAction = (value: string | number, row: SummaryZone) => {
    const messages: Record<string, (name: string) => string> = {
      view: copy.value.zoneOpening,
      edit: copy.value.zoneEditing,
      delete: copy.value.zoneDeleting
    }
    const message = messages[String(value)] ?? copy.value.zoneOpening
    toast.info(message(row.name), { description: copy.value.zoneIdDescription(row.id) })
  }
</script>

<template>
  <section
    aria-labelledby="summary-resources"
    class="flex min-w-0 flex-col gap-(--layout-group-gap)"
  >
    <div class="flex items-center gap-(--spacing-xs)">
      <h2
        id="summary-resources"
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
            <Tag
              :label="value"
              :severity="value === 'Active' ? 'success' : 'neutral'"
              size="small"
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
              @select="(_event, value) => onZoneAction(value, row)"
            >
              <DropdownMenuGroup>
                <DropdownMenuItem
                  value="view"
                  :label="copy.viewDetails"
                />
                <DropdownMenuItem
                  value="edit"
                  :label="copy.edit"
                />
              </DropdownMenuGroup>
              <DropdownMenuGroup>
                <DropdownMenuItem
                  value="delete"
                  :label="copy.delete"
                  severity="danger"
                />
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
