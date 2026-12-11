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
  import OutcomeIcon from '@aziontech/ui/outcome-icon'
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
  import { type DomainRecord, domains, type DomainStatus, removeDomain } from '../lib/domains'
  import { avatarOf } from '../lib/people'
  import { tablePreferences } from '../lib/table-preferences'

  const router = useRouter()

  const SEVERITY: Record<DomainStatus, StatusIndicatorSeverity> = {
    Active: 'success',
    Pending: 'warning',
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
    { key: 'domain', label: 'Domain' },
    {
      key: 'workload',
      label: 'Workload',
      options: values(domains.value.map((row) => row.workload).filter(Boolean))
    },
    { key: 'status', label: 'Status', options: values(['Active', 'Pending', 'Inactive']) },
    { key: 'modifiedAt', label: 'Last modified', type: 'date' }
  ])

  const columns: TableColumn[] = [
    { accessorKey: 'domain', header: 'Domain', sortable: true, principal: true, hideable: false },
    { accessorKey: 'workload', header: 'Workload', sortable: true, minWidth: 160 },
    {
      accessorKey: 'certificate',
      header: 'Certificate',
      sortable: true,
      minWidth: 176,
      narrow: false
    },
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
  } = useCollection<DomainRecord>({
    items: domains,
    columns,
    filtering: { fields: ['domain', 'workload', 'id', 'status'] },
    propertyFiltering: { properties },
    pagination: { pageSize: 10, pageSizeOptions: [10, 25, 50] },
    preferences: tablePreferences('domains-table', { columns: [{ id: 'id', visible: false }] }),
    url: { adapter: routerAdapter(router) }
  })

  const empty = computed(() => status.value === 'empty' && !loading.value)
  const noRows = computed(
    () => !loading.value && (status.value === 'empty' || status.value === 'no-match')
  )

  const tableEl = ref<TableExposed<DomainRecord> | null>(null)
  const exportCsv = () => tableEl.value?.exportCsv({ filename: 'domains.csv' })

  const createDomain = () => router.push('/app/domains/new')

  const workloadPath = (name: string) => `/app/workloads/${name}`

  const domainPath = (id: string) => `/app/domains/${id}`

  const pending = ref<DomainRecord | null>(null)
  const deleteOpen = ref(false)
  const deleting = ref(false)

  const askDelete = (row: DomainRecord) => {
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
      removeDomain(row.id)
      deleting.value = false
      deleteOpen.value = false
      pending.value = null
      toast.success(`Domain ${row.domain} deleted.`, { closable: true })
    }, 600)
  }

  const onRowOpen = (event: MouseEvent | KeyboardEvent, row: DomainRecord) => {
    if (event.target instanceof Element && event.target.closest('a, button')) return
    void router.push(domainPath(row.id))
  }

  const onRowAction = (_event: Event, value: DropdownMenuItemValue, row: DomainRecord) => {
    if (value === 'workload' && row.workload) void router.push(workloadPath(row.workload))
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
        title="Domains"
        description="The addresses your workloads answer on, with the certificates that serve them."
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
            label="Create Domain"
            icon="az az-plus"
            variant="primary"
            size="medium"
            @click="createDomain"
          />
        </template>
      </PageHeader>

      <section class="layout-section-start flex min-w-0 flex-1 flex-col gap-(--layout-section-gap)">
        <section class="flex min-w-0 flex-1 flex-col gap-(--layout-group-gap)">
          <CollectionControls
            :property-filter-props="propertyFilterProps"
            :preferences-props="preferencesProps"
            label="Filter domains"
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
              key="domains-empty"
              :padded="false"
              class="flex-1"
            >
              <template #default>
                <EmptyState
                  class="flex-1"
                  size="medium"
                  icon="az az-domains"
                  title="No domains yet"
                  description="A domain is the address people use to reach a workload. Create one, then point its DNS records at Azion."
                >
                  <template #actions>
                    <Button
                      label="Create Domain"
                      icon="az az-plus"
                      variant="primary"
                      size="medium"
                      @click="createDomain"
                    />
                  </template>
                </EmptyState>
              </template>
            </Card>

            <Card
              v-else
              key="domains-table"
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
                  aria-label="Domains"
                  @row-click="onRowOpen"
                  @row-remove="(_event, row) => askDelete(row)"
                >
                  <template #cell-domain="{ row }">
                    <TableCellLink
                      :label="row.domain"
                      :to="domainPath(row.id)"
                      destination="Domains"
                      icon="az az-domains"
                      copyable
                    />
                  </template>
                  <template #cell-workload="{ row }">
                    <TableCellLink
                      v-if="row.workload"
                      :label="row.workload"
                      :to="workloadPath(row.workload)"
                      destination="Workloads"
                      icon="az az-workloads"
                    />
                    <span
                      v-else
                      class="text-(--text-muted)"
                    >
                      Not attached
                    </span>
                  </template>
                  <template #cell-certificate="{ row }">
                    <span class="flex min-w-0 items-center gap-(--spacing-xs)">
                      <OutcomeIcon
                        :severity="row.certificate ? 'success' : 'neutral'"
                        size="small"
                        :aria-label="row.certificate ? 'Verified' : undefined"
                        :aria-hidden="row.certificate ? undefined : 'true'"
                      />
                      <span
                        class="truncate"
                        :class="row.certificate ? 'text-(--text-default)' : 'text-(--text-muted)'"
                      >
                        {{ row.certificate || 'No certificate' }}
                      </span>
                    </span>
                  </template>
                  <template #cell-id="{ value }">
                    <TableCellId
                      :value="value"
                      resource="domain"
                    />
                  </template>
                  <template #cell-status="{ row }">
                    <StatusIndicator
                      :severity="SEVERITY[row.status as DomainStatus]"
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
                      :name="row.domain"
                      @select="(event, value) => onRowAction(event, value, row)"
                    >
                      <DropdownMenuGroup>
                        <DropdownMenuItem
                          value="workload"
                          label="Open workload"
                          :disabled="!row.workload"
                        >
                          <template #leading>
                            <i
                              class="az az-workloads"
                              aria-hidden="true"
                            />
                          </template>
                        </DropdownMenuItem>
                        <DropdownMenuItem
                          value="copy"
                          label="Copy address"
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
                      title="No matching domains"
                      description="No domain matches these filters."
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
      title="Delete domain"
      confirm-label="Delete domain"
      cancel-label="Cancel"
      :loading="deleting"
      :confirmation-phrase="pending?.domain ?? ''"
      @confirm="confirmDelete"
    >
      <div class="flex flex-col gap-(--spacing-md)">
        <Alert
          severity="warning"
          label="Once confirmed, this action can't be reversed."
        />
        <p class="m-0 text-body-sm text-(--text-muted)">
          {{ pending?.domain }} stops answering, and requests to it fail until you add it again.
        </p>
      </div>
    </ConfirmDialog>
  </div>
</template>
