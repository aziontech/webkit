<script setup lang="ts">
  import Alert from '@aziontech/ui/alert'
  import Button from '@aziontech/ui/button'
  import Card from '@aziontech/ui/card'
  import ConfirmDialog from '@aziontech/ui/confirm-dialog'
  import DataTable, {
    type DropdownMenuItemValue,
    type TableColumn,
    type TableExposed
  } from '@aziontech/ui/data-table'
  import DataTablePagination from '@aziontech/ui/data-table-pagination'
  import DropdownMenuGroup from '@aziontech/ui/dropdown-menu-group'
  import DropdownMenuItem from '@aziontech/ui/dropdown-menu-item'
  import EmptyState from '@aziontech/ui/empty-state'
  import PageHeader from '@aziontech/ui/page-header'
  import StatusIndicator, { type StatusIndicatorSeverity } from '@aziontech/ui/status-indicator'
  import TableCellActions from '@aziontech/ui/table-cell-actions'
  import TableCellId from '@aziontech/ui/table-cell-id'
  import TableCellLink from '@aziontech/ui/table-cell-link'
  import TableCellTime from '@aziontech/ui/table-cell-time'
  import { toast } from '@aziontech/ui/toast'
  import {
    type FilteringProperty,
    routerAdapter,
    useCollection
  } from '@aziontech/ui/use-collection'
  import { computed, ref, watch } from 'vue'
  import { useRouter } from 'vue-router'

  import CollectionControls from '../blocks/table-view-collection-controls.vue'
  import { type DnsZoneRecord, dnsZones, type DnsZoneStatus, removeDnsZone } from '../lib/dns-zones'
  import { avatarOf } from '../lib/people'
  import { tablePreferences } from '../lib/table-preferences'

  const router = useRouter()

  type DnsZoneRow = DnsZoneRecord & { dnssecLabel: string }

  const rows = computed<DnsZoneRow[]>(() =>
    dnsZones.value.map((zone) => ({ ...zone, dnssecLabel: zone.dnssec ? 'On' : 'Off' }))
  )

  const SEVERITY: Record<DnsZoneStatus, StatusIndicatorSeverity> = {
    Active: 'success',
    Inactive: 'neutral'
  }

  const loading = ref(false)
  let refreshTimer: ReturnType<typeof setTimeout> | undefined

  const refresh = () => {
    if (loading.value) return
    loading.value = true
    clearTimeout(refreshTimer)
    refreshTimer = setTimeout(() => {
      loading.value = false
    }, 700)
  }

  const values = (list: string[]) =>
    [...new Set(list)].sort((a, b) => a.localeCompare(b)).map((value) => ({ value }))

  const properties = computed<FilteringProperty[]>(() => [
    { key: 'name', label: 'Name' },
    { key: 'domain', label: 'Domain' },
    { key: 'dnssecLabel', label: 'DNSSEC', options: values(['On', 'Off']) },
    { key: 'status', label: 'Status', options: values(['Active', 'Inactive']) },
    { key: 'modifiedAt', label: 'Last modified', type: 'date' }
  ])

  const columns: TableColumn[] = [
    { accessorKey: 'name', header: 'Name', sortable: true, principal: true, hideable: false },
    { accessorKey: 'domain', header: 'Domain', sortable: true, minWidth: 176 },
    {
      accessorKey: 'records',
      header: 'Records',
      sortable: true,
      align: 'end',
      minWidth: 96,
      narrow: false
    },
    { accessorKey: 'dnssecLabel', header: 'DNSSEC', sortable: true, minWidth: 96, narrow: false },
    { accessorKey: 'id', header: 'ID', sortable: true, minWidth: 96, narrow: false },
    { accessorKey: 'status', header: 'Status', sortable: true, minWidth: 112 },
    {
      accessorKey: 'modifiedAt',
      header: 'Last modified',
      sortable: true,
      minWidth: 144,
      narrow: false
    },
    { id: 'actions', type: 'action', hideable: false }
  ]

  const {
    paginationProps,
    tableProps,
    propertyFilterProps,
    preferencesProps,
    status,
    matchingItems,
    clearFilters,
    loading: fetching
  } = useCollection<DnsZoneRow>({
    items: rows,
    columns,
    filtering: { fields: ['name', 'domain', 'id', 'status'] },
    propertyFiltering: { properties },
    pagination: { pageSize: 10, pageSizeOptions: [10, 25, 50] },
    preferences: tablePreferences('dns-zones-table', { columns: [{ id: 'id', visible: false }] }),
    url: { adapter: routerAdapter(router) }
  })

  const empty = computed(() => status.value === 'empty' && !loading.value)
  const noRows = computed(
    () => !loading.value && (status.value === 'empty' || status.value === 'no-match')
  )

  const tableEl = ref<TableExposed<DnsZoneRow> | null>(null)
  const exportCsv = () => tableEl.value?.exportCsv({ filename: 'dns-zones.csv' })

  const createZone = () => router.push('/app/create')

  const zonePath = (name: string) => `/app/dns/${name}`

  const pending = ref<DnsZoneRow | null>(null)
  const deleteOpen = ref(false)
  const deleting = ref(false)

  const askDelete = (row: DnsZoneRow) => {
    pending.value = row
    deleteOpen.value = true
  }

  watch(deleteOpen, (open) => {
    if (!open && !deleting.value) pending.value = null
  })

  const confirmDelete = () => {
    const row = pending.value
    if (!row || deleting.value) return
    deleting.value = true
    setTimeout(() => {
      removeDnsZone(row.id)
      deleting.value = false
      deleteOpen.value = false
      pending.value = null
      toast.success(`Zone ${row.name} deleted.`, { closable: true })
    }, 600)
  }

  const onRowOpen = (event: MouseEvent | KeyboardEvent, row: DnsZoneRow) => {
    if (event.target instanceof Element && event.target.closest('a, button')) return
    void router.push(zonePath(row.name))
  }

  const onRowAction = (_event: Event, value: DropdownMenuItemValue, row: DnsZoneRow) => {
    if (value === 'records') void router.push(`${zonePath(row.name)}?tab=records`)
    if (value === 'copy') {
      void globalThis.navigator?.clipboard?.writeText(row.domain)
      toast.success(`${row.domain} copied.`)
    }
    if (value === 'delete') askDelete(row)
  }
</script>

<template>
  <div class="layout-boundary flex flex-1 flex-col">
    <div class="layout-column flex min-h-full min-w-0 flex-1 flex-col">
      <PageHeader
        size="medium"
        title="Edge DNS"
        description="The authoritative zones Azion answers for, with the records each one serves."
      >
        <template #actions>
          <Button
            label="Documentation"
            aria-label="Documentation (opens in a new tab)"
            icon="az az-book"
            variant="outline"
            size="medium"
            href="https://www.azion.com/en/documentation/"
            target="_blank"
          />
          <Button
            v-if="!empty"
            label="Create Zone"
            icon="az az-plus"
            variant="primary"
            size="medium"
            @click="createZone"
          />
        </template>
      </PageHeader>

      <section class="layout-section-start flex min-w-0 flex-1 flex-col gap-(--layout-section-gap)">
        <section class="flex min-w-0 flex-1 flex-col gap-(--layout-group-gap)">
          <CollectionControls
            :property-filter-props="propertyFilterProps"
            :preferences-props="preferencesProps"
            label="Filter zones"
            :loading="loading"
            :disabled="empty"
            :download-disabled="empty || !matchingItems.length"
            @refresh="refresh"
            @download="exportCsv"
          />

          <section
            :data-empty="noRows || undefined"
            class="flex min-h-0 flex-col data-[empty]:flex-1"
          >
            <Card
              v-if="empty"
              key="dns-zones-empty"
              :padded="false"
              class="flex-1"
            >
              <template #default>
                <EmptyState
                  class="flex-1"
                  size="medium"
                  icon="az az-edge-dns"
                  title="No zones yet"
                  description="A zone holds the DNS records of one domain. Create one, then set its nameservers at your domain provider."
                >
                  <template #actions>
                    <Button
                      label="Create Zone"
                      icon="az az-plus"
                      variant="primary"
                      size="medium"
                      @click="createZone"
                    />
                  </template>
                </EmptyState>
              </template>
            </Card>

            <Card
              v-else
              key="dns-zones-table"
              :padded="false"
              class="flex-1"
            >
              <template #default>
                <DataTable
                  ref="tableEl"
                  v-bind="tableProps"
                  :loading="fetching || loading"
                  sortable
                  :bordered="false"
                  aria-label="DNS zones"
                  @row-click="onRowOpen"
                  @row-remove="(_event, row) => askDelete(row)"
                >
                  <template #cell-name="{ row }">
                    <TableCellLink
                      :label="row.name"
                      :to="zonePath(row.name)"
                      destination="Edge DNS"
                      icon="az az-edge-dns"
                    />
                  </template>
                  <template #cell-domain="{ row }">
                    <TableCellLink
                      :label="row.domain"
                      :href="`https://${row.domain}`"
                      icon="az az-domains"
                      copyable
                    />
                  </template>
                  <template #cell-records="{ row }">
                    <span class="tabular-nums">{{ row.records }}</span>
                  </template>
                  <template #cell-id="{ value }">
                    <TableCellId
                      :value="value"
                      resource="zone"
                    />
                  </template>
                  <template #cell-status="{ row }">
                    <StatusIndicator
                      :severity="SEVERITY[row.status as DnsZoneStatus]"
                      :label="row.status"
                    />
                  </template>
                  <template #cell-modifiedAt="{ row }">
                    <TableCellTime
                      :value="row.modifiedAt"
                      :author="row.owner"
                      :avatar-src="avatarOf(row.owner)"
                    />
                  </template>
                  <template #header-actions>
                    <span class="sr-only">Actions</span>
                  </template>
                  <template #cell-actions="{ row }">
                    <TableCellActions
                      :name="row.name"
                      @select="(event, value) => onRowAction(event, value, row)"
                    >
                      <DropdownMenuGroup>
                        <DropdownMenuItem
                          value="records"
                          label="Open records"
                        >
                          <template #leading>
                            <i
                              class="az az-list"
                              aria-hidden="true"
                            />
                          </template>
                        </DropdownMenuItem>
                        <DropdownMenuItem
                          value="copy"
                          label="Copy domain"
                        >
                          <template #leading>
                            <i
                              class="az az-copy"
                              aria-hidden="true"
                            />
                          </template>
                        </DropdownMenuItem>
                      </DropdownMenuGroup>
                      <DropdownMenuGroup>
                        <DropdownMenuItem
                          value="delete"
                          label="Delete"
                          severity="danger"
                        >
                          <template #leading>
                            <i
                              class="az az-trash"
                              aria-hidden="true"
                            />
                          </template>
                        </DropdownMenuItem>
                      </DropdownMenuGroup>
                    </TableCellActions>
                  </template>
                  <template #empty>
                    <EmptyState
                      size="medium"
                      icon="az az-filter-off"
                      title="No matching zones"
                      description="No zone matches these filters."
                    >
                      <template #actions>
                        <Button
                          label="Clear filters"
                          variant="outline"
                          size="small"
                          @click="clearFilters"
                        />
                      </template>
                    </EmptyState>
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
          </section>
        </section>
      </section>
    </div>

    <ConfirmDialog
      v-model:open="deleteOpen"
      title="Delete zone"
      confirm-label="Delete zone"
      cancel-label="Cancel"
      :loading="deleting"
      :confirmation-phrase="pending?.name ?? ''"
      @confirm="confirmDelete"
    >
      <div class="flex flex-col gap-(--spacing-md)">
        <Alert
          severity="warning"
          label="Once confirmed, this action can't be reversed."
        />
        <p class="m-0 text-body-sm text-(--text-muted)">
          {{ pending?.domain }} stops resolving through Azion, and every record in
          {{ pending?.name }} is removed.
        </p>
      </div>
    </ConfirmDialog>
  </div>
</template>
