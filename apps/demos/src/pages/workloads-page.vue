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
  import StatusIndicator from '@aziontech/ui/status-indicator'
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
  import { avatarOf } from '../lib/people'
  import { tablePreferences } from '../lib/table-preferences'
  import {
    cloneWorkload,
    deleteWorkload,
    deployWorkload,
    type Workload,
    workloads,
    workloadStatusSeverity
  } from '../lib/workloads'

  const router = useRouter()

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

  const properties = computed<FilteringProperty[]>(() => [
    { key: 'name', label: 'Name' },
    { key: 'status', label: 'Status', options: [{ value: 'Live' }, { value: 'Inactive' }] },
    {
      key: 'owner',
      label: 'Author',
      options: [...new Set(workloads.value.map((item) => item.owner))]
        .sort((a, b) => a.localeCompare(b))
        .map((value) => ({ value }))
    },
    { key: 'domain', label: 'Domain' },
    { key: 'modifiedAt', label: 'Last modified', type: 'date' }
  ])

  const columns: TableColumn[] = [
    { accessorKey: 'name', header: 'Name', sortable: true, principal: true, hideable: false },
    { accessorKey: 'id', header: 'ID', minWidth: 96, narrow: false },
    { accessorKey: 'domain', header: 'Domains', grow: 2, narrow: false },
    { accessorKey: 'status', header: 'Status', sortable: true, minWidth: 104 },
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
  } = useCollection<Workload>({
    items: workloads,
    columns,
    filtering: { fields: ['name', 'id', 'domains', 'owner', 'status'] },
    propertyFiltering: { properties },
    pagination: { pageSize: 10, pageSizeOptions: [10, 25, 50] },
    preferences: tablePreferences('workloads-table', { columns: [{ id: 'id', visible: false }] }),
    url: { adapter: routerAdapter(router) }
  })

  const empty = computed(() => status.value === 'empty' && !loading.value)
  const noRows = computed(
    () => !loading.value && (status.value === 'empty' || status.value === 'no-match')
  )

  const workloadsTableEl = ref<TableExposed<Workload> | null>(null)
  const exportCsv = () => workloadsTableEl.value?.exportCsv({ filename: 'workloads.csv' })

  const workloadPath = (row: Workload) => `/app/workloads/${row.name}`

  const createWorkload = () =>
    toast.info('Creating a workload is not part of this demo.', { closable: true })

  const pending = ref<Workload | null>(null)
  const deleteOpen = ref(false)
  const deleting = ref(false)

  const askDelete = (row: Workload) => {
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
      deleteWorkload(row.name)
      deleting.value = false
      deleteOpen.value = false
      pending.value = null
      toast.success(`Workload ${row.name} deleted.`, { closable: true })
    }, 600)
  }

  const onRowOpen = (event: MouseEvent | KeyboardEvent, row: Workload) => {
    if (event instanceof KeyboardEvent) router.push(workloadPath(row))
  }

  const onRowAction = (_event: Event, value: DropdownMenuItemValue, row: Workload) => {
    if (value === 'deploy') deployWorkload(row.name)
    if (value === 'view') router.push(workloadPath(row))
    if (value === 'delete') askDelete(row)
    if (value === 'clone') {
      const copy = cloneWorkload(row.name)
      if (copy) toast.success(`Workload ${copy.name} created from ${row.name}.`, { closable: true })
    }
  }
</script>

<template>
  <div class="layout-boundary flex flex-1 flex-col">
    <div class="layout-column flex min-h-full min-w-0 flex-1 flex-col">
      <PageHeader
        size="medium"
        title="Workloads"
        description="Serve your applications and firewalls on your domains."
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
            label="Create Workload"
            icon="az az-plus"
            variant="primary"
            size="medium"
            @click="createWorkload"
          />
        </template>
      </PageHeader>

      <section class="layout-section-start flex min-w-0 flex-1 flex-col gap-(--layout-section-gap)">
        <section class="flex min-w-0 flex-1 flex-col gap-(--layout-group-gap)">
          <CollectionControls
            :property-filter-props="propertyFilterProps"
            :preferences-props="preferencesProps"
            label="Filter workloads"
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
              key="workloads-empty"
              :padded="false"
              class="flex-1"
            >
              <template #default>
                <EmptyState
                  class="flex-1"
                  size="medium"
                  icon="az az-workloads"
                  title="No workloads yet"
                  description="A workload serves an application and its firewall on your domains. Create one to start serving traffic."
                >
                  <template #actions>
                    <Button
                      label="Create Workload"
                      icon="az az-plus"
                      variant="primary"
                      size="medium"
                      @click="createWorkload"
                    />
                  </template>
                </EmptyState>
              </template>
            </Card>

            <Card
              v-else
              key="workloads-table"
              :padded="false"
              class="flex-1"
            >
              <template #default>
                <DataTable
                  ref="workloadsTableEl"
                  v-bind="tableProps"
                  :loading="fetching"
                  sortable
                  :bordered="false"
                  @row-click="onRowOpen"
                  @row-remove="(_event, row) => askDelete(row)"
                >
                  <template #cell-name="{ row }">
                    <TableCellLink
                      :label="row.name"
                      :to="workloadPath(row)"
                      destination="Workloads"
                      icon="az az-workloads"
                    />
                  </template>
                  <template #cell-id="{ value }">
                    <TableCellId
                      :value="value"
                      resource="workload"
                    />
                  </template>
                  <template #cell-domain="{ row }">
                    <TableCellLink
                      :label="row.domain"
                      :href="`https://${row.domain}`"
                      :more="
                        row.domains.slice(1).map((label) => ({ label, href: `https://${label}` }))
                      "
                      :noun="{ one: 'domain', other: 'domains' }"
                      icon="az az-domains"
                      copyable
                    />
                  </template>
                  <template #cell-status="{ value }">
                    <StatusIndicator
                      :label="value"
                      :severity="workloadStatusSeverity(value)"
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
                          value="deploy"
                          label="Deploy"
                        >
                          <template #leading>
                            <i
                              class="az az-cloud-upload"
                              aria-hidden="true"
                            />
                          </template>
                        </DropdownMenuItem>
                        <DropdownMenuItem
                          value="view"
                          label="View details"
                        >
                          <template #leading>
                            <i
                              class="az az-eye"
                              aria-hidden="true"
                            />
                          </template>
                        </DropdownMenuItem>
                        <DropdownMenuItem
                          value="clone"
                          label="Clone"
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
                      title="No matching workloads"
                      description="No workload matches these filters."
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
      title="Delete workload"
      confirm-label="Delete workload"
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
          {{ pending?.name }} stops serving
          {{
            pending && pending.domains.length > 1
              ? `its ${pending.domains.length} domains`
              : (pending?.domain ?? 'its domain')
          }}, and its deployments are deleted.
        </p>
      </div>
    </ConfirmDialog>
  </div>
</template>
