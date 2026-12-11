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
  import { glyphOf } from '../blocks/view-card.frameworks'
  import ApplicationCards from '../components/application-cards.vue'
  import { APPLICATION_STATUS, type ApplicationRow } from '../lib/application-status'
  import {
    applicationDeployments,
    applicationModifiedAt,
    applicationPath,
    applicationRepository,
    applications,
    applicationVersionPath,
    applicationWorkload,
    cloneApplication,
    removeApplications,
    workingVersion
  } from '../lib/applications'
  import { avatarOf } from '../lib/people'
  import { tablePreferences } from '../lib/table-preferences'

  const router = useRouter()

  const rows = computed<ApplicationRow[]>(() =>
    applications.value.map((application) => {
      const latest = applicationDeployments(application.name)[0]
      return {
        id: application.id,
        name: application.name,
        framework: application.framework ?? '',
        repository: applicationRepository(application.name),
        workload: latest ? (applicationWorkload(application.name)?.name ?? '') : '',
        status: latest?.status ?? 'Not deployed',
        owner: application.owner,
        modifiedAt: applicationModifiedAt(application.name)
      }
    })
  )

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

  const values = (list: string[]) => list.map((value) => ({ value }))

  const properties = computed<FilteringProperty[]>(() => [
    { key: 'name', label: 'Name' },
    {
      key: 'owner',
      label: 'Author',
      options: values(
        [...new Set(rows.value.map((row) => row.owner))].sort((a, b) => a.localeCompare(b))
      )
    },
    {
      key: 'status',
      label: 'Status',
      options: values([...new Set(rows.value.map((row) => row.status))])
    },
    { key: 'modifiedAt', label: 'Last modified', type: 'date' }
  ])

  const columns: TableColumn[] = [
    { accessorKey: 'name', header: 'Name', sortable: true, principal: true, hideable: false },
    { accessorKey: 'repository', header: 'Repository', grow: 2, narrow: false },
    { accessorKey: 'workload', header: 'Workloads', grow: 2, narrow: false },
    { accessorKey: 'id', header: 'ID', sortable: true, minWidth: 96, narrow: false },
    { accessorKey: 'status', header: 'Status', sortable: true, minWidth: 128 },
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
    cardListProps,
    preferences,
    status,
    matchingItems,
    clearFilters,
    loading: fetching
  } = useCollection<ApplicationRow>({
    items: rows,
    columns,
    filtering: { fields: ['name', 'repository', 'workload', 'id', 'status', 'owner'] },
    propertyFiltering: { properties },
    pagination: { pageSize: 10, pageSizeOptions: [10, 25, 50] },
    preferences: tablePreferences('applications-table', {
      columns: [{ id: 'id', visible: false }]
    }),
    url: { adapter: routerAdapter(router) }
  })

  const empty = computed(() => status.value === 'empty' && !loading.value)
  const noRows = computed(
    () => !loading.value && (status.value === 'empty' || status.value === 'no-match')
  )
  const cardsView = computed(() => preferences.value.view === 'cards')
  const visibleColumns = computed(() =>
    preferences.value.columns.filter((column) => column.visible).map((column) => column.id)
  )

  const tableEl = ref<TableExposed<ApplicationRow> | null>(null)
  const exportCsv = () => tableEl.value?.exportCsv({ filename: 'applications.csv' })

  const createApplication = () => router.push('/app/create')

  const pending = ref<ApplicationRow | null>(null)
  const deleteOpen = ref(false)
  const deleting = ref(false)

  const askDelete = (row: ApplicationRow) => {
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
      removeApplications(applications.value.filter((item) => item.id === row.id))
      deleting.value = false
      deleteOpen.value = false
      pending.value = null
      toast.success(`Application ${row.name} deleted.`, { closable: true })
    }, 600)
  }

  const onRowOpen = (event: MouseEvent | KeyboardEvent, row: ApplicationRow) => {
    if (event.target instanceof Element && event.target.closest('a, button')) return
    void router.push(applicationPath(row.name))
  }

  const connectRepository = (row: ApplicationRow) => {
    void router.push(`${applicationPath(row.name)}/build`)
  }

  const onRowAction = (_event: Event, value: DropdownMenuItemValue, row: ApplicationRow) => {
    if (value === 'deploy')
      void router.push({ path: applicationPath(row.name), query: { deploy: '1' } })
    if (value === 'view') void router.push(applicationPath(row.name))
    if (value === 'edit') {
      const version = workingVersion(row.name)
      void router.push(
        version ? applicationVersionPath(row.name, version.id) : applicationPath(row.name)
      )
    }
    if (value === 'clone') {
      const copy = cloneApplication(row.name)
      if (copy)
        toast.success(`Application ${copy.name} created from ${row.name}.`, { closable: true })
    }
    if (value === 'delete') askDelete(row)
  }
</script>

<template>
  <div class="layout-boundary flex flex-1 flex-col">
    <div class="layout-column flex min-h-full min-w-0 flex-1 flex-col">
      <PageHeader
        size="medium"
        title="Applications"
        description="Build, deploy, and manage your applications."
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
            label="Create Application"
            icon="az az-plus"
            variant="primary"
            size="medium"
            @click="createApplication"
          />
        </template>
      </PageHeader>

      <section class="layout-section-start flex min-w-0 flex-1 flex-col gap-(--layout-section-gap)">
        <section class="flex min-w-0 flex-1 flex-col gap-(--layout-group-gap)">
          <CollectionControls
            :property-filter-props="propertyFilterProps"
            :preferences-props="preferencesProps"
            label="Filter applications"
            cards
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
              key="applications-empty"
              :padded="false"
              class="flex-1"
            >
              <template #default>
                <EmptyState
                  class="flex-1"
                  size="medium"
                  icon="az az-applications"
                  title="No applications yet"
                  description="An application holds your code, its build and its versions. Create one to start serving traffic."
                >
                  <template #actions>
                    <Button
                      label="Create Application"
                      icon="az az-plus"
                      variant="primary"
                      size="medium"
                      @click="createApplication"
                    />
                  </template>
                </EmptyState>
              </template>
            </Card>

            <ApplicationCards
              v-else-if="cardsView"
              key="applications-cards"
              :card-list-props="cardListProps"
              :pagination-props="paginationProps"
              :columns="visibleColumns"
              :loading="fetching || loading"
            >
              <template #empty>
                <EmptyState
                  size="medium"
                  icon="az az-filter-off"
                  title="No matching applications"
                  description="No application matches these filters."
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
            </ApplicationCards>

            <Card
              v-else
              key="applications-table"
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
                  aria-label="Applications"
                  @row-click="onRowOpen"
                  @row-remove="(_event, row) => askDelete(row)"
                >
                  <template #cell-name="{ row }">
                    <TableCellLink
                      :label="row.name"
                      :to="applicationPath(row.name)"
                      destination="Applications"
                      :icon="glyphOf(row.framework).icon"
                    />
                  </template>
                  <template #cell-repository="{ row }">
                    <TableCellLink
                      key="repository"
                      v-if="row.repository"
                      :label="row.repository"
                      :href="`https://github.com/${row.repository}`"
                      icon="az az-github"
                    />
                    <Button
                      key="connect"
                      v-else
                      label="Connect Git Repository"
                      variant="link"
                      @click="connectRepository(row)"
                    />
                  </template>
                  <template #cell-workload="{ row }">
                    <TableCellLink
                      v-if="row.workload"
                      :label="row.workload"
                      :to="`/app/workloads/${row.workload}`"
                      destination="Workloads"
                      icon="az az-workloads"
                    />
                    <span
                      v-else
                      class="text-(--text-muted)"
                      >—</span
                    >
                  </template>
                  <template #cell-id="{ value }">
                    <TableCellId
                      :value="value"
                      resource="application"
                    />
                  </template>
                  <template #cell-status="{ row }">
                    <StatusIndicator
                      :severity="APPLICATION_STATUS[row.status].severity"
                      :loading="APPLICATION_STATUS[row.status].loading"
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
                          value="edit"
                          label="Edit"
                        >
                          <template #leading>
                            <i
                              class="az az-pencil"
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
                      title="No matching applications"
                      description="No application matches these filters."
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
      title="Delete application"
      confirm-label="Delete application"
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
          {{ pending?.name }} stops serving, and its versions and deployments are deleted.
        </p>
      </div>
    </ConfirmDialog>
  </div>
</template>
