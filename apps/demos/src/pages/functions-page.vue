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
  import SparkChart from '@aziontech/ui/spark-chart'
  import StatusIndicator from '@aziontech/ui/status-indicator'
  import TableCellActions from '@aziontech/ui/table-cell-actions'
  import TableCellId from '@aziontech/ui/table-cell-id'
  import TableCellLink from '@aziontech/ui/table-cell-link'
  import TableCellTime from '@aziontech/ui/table-cell-time'
  import Tag from '@aziontech/ui/tag'
  import { toast } from '@aziontech/ui/toast'
  import {
    type FilteringProperty,
    routerAdapter,
    useCollection
  } from '@aziontech/ui/use-collection'
  import { useLocale } from '@aziontech/ui/use-locale'
  import { computed, ref, watch } from 'vue'
  import { useRouter } from 'vue-router'

  import CollectionControls from '../blocks/table-view-collection-controls.vue'
  import {
    cloneFunction,
    ENVIRONMENT_LABEL,
    functionPath,
    functions,
    invocationTrend,
    removeFunctions
  } from '../lib/functions'
  import { avatarOf } from '../lib/people'
  import { tablePreferences } from '../lib/table-preferences'

  type FunctionStatus = 'Active' | 'Inactive'

  interface FunctionRow {
    id: string
    name: string
    runsOn: string
    instances: number
    invocations: number
    trend: number[]
    status: FunctionStatus
    owner: string
    modifiedAt: Date
  }

  const NO_DATA_TREND = [3, 4, 3.4, 4.6, 4, 5, 4.4, 5.4]

  const router = useRouter()
  const { formatNumber } = useLocale()

  const rows = computed<FunctionRow[]>(() =>
    functions.value.map((record) => ({
      id: record.id,
      name: record.name,
      runsOn: ENVIRONMENT_LABEL[record.executionEnvironment],
      instances: record.instances,
      invocations: record.invocations,
      trend: invocationTrend(record.name, record.invocations),
      status: record.active ? 'Active' : 'Inactive',
      owner: record.owner,
      modifiedAt: record.modifiedAt
    }))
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
    { key: 'runsOn', label: 'Runs on', options: values(Object.values(ENVIRONMENT_LABEL)) },
    {
      key: 'owner',
      label: 'Author',
      options: values(
        [...new Set(rows.value.map((row) => row.owner))].sort((a, b) => a.localeCompare(b))
      )
    },
    { key: 'status', label: 'Status', options: values(['Active', 'Inactive']) },
    { key: 'modifiedAt', label: 'Last modified', type: 'date' }
  ])

  const columns: TableColumn[] = [
    { accessorKey: 'name', header: 'Name', sortable: true, principal: true, hideable: false },
    { accessorKey: 'runsOn', header: 'Runs on', sortable: true, minWidth: 128, narrow: false },
    {
      accessorKey: 'instances',
      header: 'Instances',
      sortable: true,
      align: 'end',
      minWidth: 96,
      narrow: false
    },
    {
      accessorKey: 'invocations',
      header: 'Invocations (24h)',
      sortable: true,
      align: 'end',
      minWidth: 208,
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
  } = useCollection<FunctionRow>({
    items: rows,
    columns,
    filtering: { fields: ['name', 'runsOn', 'id', 'status', 'owner'] },
    propertyFiltering: { properties },
    pagination: { pageSize: 10, pageSizeOptions: [10, 25, 50] },
    preferences: tablePreferences('functions-table', { columns: [{ id: 'id', visible: false }] }),
    url: { adapter: routerAdapter(router) }
  })

  const empty = computed(() => status.value === 'empty' && !loading.value)
  const noRows = computed(
    () => !loading.value && (status.value === 'empty' || status.value === 'no-match')
  )

  const tableEl = ref<TableExposed<FunctionRow> | null>(null)
  const exportCsv = () => tableEl.value?.exportCsv({ filename: 'functions.csv' })

  const createFunction = () => router.push('/app/create')

  const pending = ref<FunctionRow | null>(null)
  const deleteOpen = ref(false)
  const deleting = ref(false)

  const askDelete = (row: FunctionRow) => {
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
      removeFunctions([row.id])
      deleting.value = false
      deleteOpen.value = false
      pending.value = null
      toast.success(`Function ${row.name} deleted.`, { closable: true })
    }, 600)
  }

  const openTab = (row: FunctionRow, tab = '') =>
    void router.push(tab ? `${functionPath(row.name)}/${tab}` : functionPath(row.name))

  const onRowOpen = (event: MouseEvent | KeyboardEvent, row: FunctionRow) => {
    if (event.target instanceof Element && event.target.closest('a, button')) return
    openTab(row)
  }

  const onRowAction = (_event: Event, value: DropdownMenuItemValue, row: FunctionRow) => {
    if (value === 'view') openTab(row)
    if (value === 'code') openTab(row, 'code')
    if (value === 'settings') openTab(row, 'settings')
    if (value === 'invocations') void router.push(`${functionPath(row.name)}/invocations`)
    if (value === 'clone') {
      const copy = cloneFunction(row.name)
      if (copy) toast.success(`Function ${copy.name} created from ${row.name}.`, { closable: true })
    }
    if (value === 'delete') askDelete(row)
  }
</script>

<template>
  <div class="layout-boundary flex flex-1 flex-col">
    <div class="layout-column flex min-h-full min-w-0 flex-1 flex-col">
      <PageHeader
        size="medium"
        title="Functions"
        description="Write code that runs on every request your applications and firewalls handle."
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
            label="Create Function"
            icon="az az-plus"
            variant="primary"
            size="medium"
            @click="createFunction"
          />
        </template>
      </PageHeader>

      <section class="layout-section-start flex min-w-0 flex-1 flex-col gap-(--layout-section-gap)">
        <section class="flex min-w-0 flex-1 flex-col gap-(--layout-group-gap)">
          <CollectionControls
            :property-filter-props="propertyFilterProps"
            :preferences-props="preferencesProps"
            label="Filter functions"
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
              key="functions-empty"
              :padded="false"
              class="flex-1"
            >
              <template #default>
                <EmptyState
                  class="flex-1"
                  size="medium"
                  icon="az az-functions"
                  title="No functions yet"
                  description="A function runs your code on each request, before or after routing. Create one, then add it to an application or a firewall."
                >
                  <template #actions>
                    <Button
                      label="Create Function"
                      icon="az az-plus"
                      variant="primary"
                      size="medium"
                      @click="createFunction"
                    />
                  </template>
                </EmptyState>
              </template>
            </Card>

            <Card
              v-else
              key="functions-table"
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
                  aria-label="Functions"
                  @row-click="onRowOpen"
                  @row-remove="(_event, row) => askDelete(row)"
                >
                  <template #cell-name="{ row }">
                    <TableCellLink
                      :label="row.name"
                      :to="functionPath(row.name)"
                      destination="Functions"
                      icon="az az-functions"
                    />
                  </template>
                  <template #cell-instances="{ row }">
                    <span class="tabular-nums">{{ formatNumber(row.instances) }}</span>
                  </template>
                  <template #cell-invocations="{ row }">
                    <span class="inline-flex items-center justify-end gap-(--spacing-sm)">
                      <span
                        v-if="row.invocations > 0"
                        class="w-20 shrink-0"
                      >
                        <SparkChart
                          type="line"
                          size="small"
                          :values="row.trend"
                        />
                      </span>
                      <span
                        v-else
                        class="relative w-20 shrink-0"
                      >
                        <span class="block opacity-40">
                          <SparkChart
                            size="small"
                            color="other"
                            from-zero
                            :values="NO_DATA_TREND"
                          />
                        </span>
                        <span class="absolute inset-0 flex items-center justify-center">
                          <Tag
                            severity="neutral"
                            size="small"
                            label="No data"
                          />
                        </span>
                      </span>
                      <span class="min-w-16 text-end tabular-nums">{{
                        formatNumber(row.invocations)
                      }}</span>
                    </span>
                  </template>
                  <template #cell-id="{ value }">
                    <TableCellId
                      :value="value"
                      resource="function"
                    />
                  </template>
                  <template #cell-status="{ row }">
                    <StatusIndicator
                      :severity="row.status === 'Active' ? 'success' : 'neutral'"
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
                          value="code"
                          label="Edit code"
                        >
                          <template #leading>
                            <i
                              class="az az-code"
                              aria-hidden="true"
                            />
                          </template>
                        </DropdownMenuItem>
                        <DropdownMenuItem
                          value="settings"
                          label="Settings"
                        >
                          <template #leading>
                            <i
                              class="az az-settings"
                              aria-hidden="true"
                            />
                          </template>
                        </DropdownMenuItem>
                        <DropdownMenuItem
                          value="invocations"
                          label="Invocations"
                        >
                          <template #leading>
                            <i
                              class="az az-wave-pulse"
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
                      title="No matching functions"
                      description="No function matches these filters."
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
      title="Delete function"
      confirm-label="Delete function"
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
          {{ pending?.name }} stops running, and its instances are removed from the applications and
          firewalls that use it.
        </p>
      </div>
    </ConfirmDialog>
  </div>
</template>
