<script setup lang="ts">
  import Button from '@aziontech/ui/button'
  import Card from '@aziontech/ui/card'
  import DataTable, {
    type DropdownMenuItemValue,
    type TableColumn,
    type TableExposed
  } from '@aziontech/ui/data-table'
  import DataTablePagination from '@aziontech/ui/data-table-pagination'
  import DropdownMenuGroup from '@aziontech/ui/dropdown-menu-group'
  import DropdownMenuItem from '@aziontech/ui/dropdown-menu-item'
  import EmptyState from '@aziontech/ui/empty-state'
  import StatusIndicator, { type StatusIndicatorSeverity } from '@aziontech/ui/status-indicator'
  import TableCellActions from '@aziontech/ui/table-cell-actions'
  import TableCellId from '@aziontech/ui/table-cell-id'
  import TableCellLink from '@aziontech/ui/table-cell-link'
  import TableCellTime from '@aziontech/ui/table-cell-time'
  import Tag from '@aziontech/ui/tag'
  import { toast } from '@aziontech/ui/toast'
  import { type FilteringProperty, useCollection } from '@aziontech/ui/use-collection'
  import { computed, ref } from 'vue'
  import { useRouter } from 'vue-router'

  import CollectionControls from '../blocks/table-view-collection-controls.vue'
  import { tablePreferences } from '../lib/table-preferences'
  import {
    type WorkloadDeployment,
    type WorkloadDeploymentStatus,
    workloadEnvironments
  } from '../lib/workloads'

  /** One row of the table. */
  export interface DeploymentsTableRow extends WorkloadDeployment {
    /** The workload the deployment serves, shown in the Workload column. */
    workload?: string
  }

  export interface DeploymentsTableProps {
    /** The deployments, newest first. */
    deployments: DeploymentsTableRow[]
    /** Builds the address of a deployment's page. */
    deploymentPath: (row: DeploymentsTableRow) => string
    /** What the deployments belong to, named in the empty state and the CSV file. */
    name: string
    /** The key the table preferences are saved under. */
    storageKey: string
    /** Shows the Workload column at first; a workload's own list hides it, and Columns brings it back. */
    showWorkload?: boolean
    /** The empty state offers Deploy. */
    deployable?: boolean
    /** A deployment is in flight. */
    deploying?: boolean
  }

  const props = withDefaults(defineProps<DeploymentsTableProps>(), {
    showWorkload: true,
    deployable: false,
    deploying: false
  })

  const emit = defineEmits<{
    deploy: [event: MouseEvent]
  }>()

  const STATUS: Record<
    WorkloadDeploymentStatus,
    { severity: StatusIndicatorSeverity; loading: boolean }
  > = {
    Ready: { severity: 'success', loading: false },
    Building: { severity: 'info', loading: true },
    Queued: { severity: 'warning', loading: false },
    Error: { severity: 'danger', loading: false },
    Draft: { severity: 'neutral', loading: false }
  }

  const columns: TableColumn[] = [
    { accessorKey: 'version', header: 'Version', sortable: true, principal: true, hideable: false },
    { accessorKey: 'id', header: 'ID', minWidth: 80, narrow: false },
    { accessorKey: 'status', header: 'Status', sortable: true, minWidth: 128 },
    { accessorKey: 'workload', header: 'Workload', sortable: true },
    { accessorKey: 'environment', header: 'Environment', sortable: true, minWidth: 104 },
    { accessorKey: 'deployedAt', header: 'Deployed', sortable: true, minWidth: 120 },
    { id: 'actions', type: 'action', hideable: false }
  ]

  const router = useRouter()

  const deployments = computed(() => props.deployments)

  const values = (list: string[]) => list.map((value) => ({ value }))

  const properties = computed<FilteringProperty[]>(() => [
    { key: 'version', label: 'Version' },
    { key: 'status', label: 'Status', options: values(Object.keys(STATUS)) },
    { key: 'workload', label: 'Workload' },
    {
      key: 'type',
      label: 'Type',
      options: values([...new Set(deployments.value.map((row) => row.type))].sort())
    },
    {
      key: 'environment',
      label: 'Environment',
      options: values(workloadEnvironments.map((environment) => environment.name))
    },
    {
      key: 'author',
      label: 'Author',
      options: values(
        [...new Set(deployments.value.map((row) => row.author))].sort((a, b) => a.localeCompare(b))
      )
    },
    { key: 'deployedAt', label: 'Deployed', type: 'date' }
  ])

  const {
    paginationProps,
    tableProps,
    propertyFilterProps,
    preferencesProps,
    status,
    matchingItems,
    clearFilters,
    loading: fetching
  } = useCollection<DeploymentsTableRow>({
    items: deployments,
    columns,
    filtering: { fields: ['version', 'workload', 'id', 'status', 'type', 'environment', 'author'] },
    propertyFiltering: { properties },
    pagination: { pageSize: 10, pageSizeOptions: [10, 25, 50] },
    preferences: tablePreferences(props.storageKey, {
      columns: [
        { id: 'id', visible: false },
        { id: 'workload', visible: props.showWorkload }
      ]
    })
  })

  const empty = computed(() => status.value === 'empty' && !loading.value)
  const noRows = computed(
    () => !loading.value && (status.value === 'empty' || status.value === 'no-match')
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

  const tableEl = ref<TableExposed<DeploymentsTableRow> | null>(null)
  const exportCsv = () => tableEl.value?.exportCsv({ filename: `${props.name}-deployments.csv` })

  const onRowClick = (event: MouseEvent | KeyboardEvent, row: DeploymentsTableRow) => {
    if (event.target instanceof Element && event.target.closest('a, button')) return
    void router.push(props.deploymentPath(row))
  }

  const onRowAction = (value: DropdownMenuItemValue, row: DeploymentsTableRow) => {
    if (value === 'view') {
      void router.push(props.deploymentPath(row))
      return
    }
    if (value === 'redeploy') {
      toast.info(`Redeploy started for version ${row.version}.`, { closable: true })
      return
    }
    toast.success(`Version ${row.version} promoted to production.`, { closable: true })
  }
</script>

<template>
  <div
    :data-empty="noRows || undefined"
    class="flex min-h-0 min-w-0 flex-col gap-(--layout-group-gap) data-[empty]:flex-1"
  >
    <CollectionControls
      :property-filter-props="propertyFilterProps"
      :preferences-props="preferencesProps"
      label="Filter deployments"
      :loading="loading"
      :disabled="empty"
      :download-disabled="empty || !matchingItems.length"
      @refresh="refresh"
      @download="exportCsv"
    />

    <Card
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
          aria-label="Deployments"
          @row-click="onRowClick"
        >
          <template #cell-version="{ row }">
            <span class="flex min-w-0 items-center gap-(--spacing-2xs)">
              <span class="truncate tabular-nums">{{ row.version }}</span>
              <Tag
                v-if="row.current"
                label="Current"
                severity="info"
                size="small"
                icon="az az-circle-arrow-up"
                class="shrink-0"
              />
            </span>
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
              resource="deployment"
            />
          </template>
          <template #cell-status="{ row }">
            <span class="flex min-w-0 items-center gap-(--spacing-xs)">
              <StatusIndicator
                :severity="STATUS[row.status as WorkloadDeploymentStatus].severity"
                :loading="STATUS[row.status as WorkloadDeploymentStatus].loading"
                :label="row.status"
              />
              <span
                v-if="row.duration"
                class="shrink-0 tabular-nums text-body-xs text-(--text-muted)"
              >
                {{ row.duration }}
              </span>
            </span>
          </template>
          <template #cell-environment="{ value }">
            <Tag
              :label="value"
              severity="neutral"
              size="medium"
            />
          </template>
          <template #cell-deployedAt="{ row }">
            <TableCellTime
              :value="row.deployedAt"
              :author="row.author"
            />
          </template>
          <template #header-actions>
            <span class="sr-only">Actions</span>
          </template>
          <template #cell-actions="{ row }">
            <TableCellActions
              :name="row.version"
              @select="(_event, value) => onRowAction(value, row)"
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
                  value="redeploy"
                  label="Redeploy"
                >
                  <template #leading>
                    <i
                      class="az az-refresh"
                      aria-hidden="true"
                    />
                  </template>
                </DropdownMenuItem>
                <DropdownMenuItem
                  value="promote"
                  label="Promote to production"
                >
                  <template #leading>
                    <i
                      class="az az-circle-arrow-up"
                      aria-hidden="true"
                    />
                  </template>
                </DropdownMenuItem>
              </DropdownMenuGroup>
            </TableCellActions>
          </template>
          <template #empty>
            <EmptyState
              v-if="!empty"
              key="deployments-no-match"
              size="medium"
              icon="az az-filter-off"
              title="No matching deployments"
              description="No deployment matches these filters."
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
            <EmptyState
              v-else
              key="deployments-empty"
              size="medium"
              icon="az az-cloud-upload"
              title="No deployments yet"
              :description="
                deployable
                  ? `Deploy ${name} to create its first deployment. Every run is listed here.`
                  : 'Every deployment of your workloads and applications is listed here.'
              "
            >
              <template
                v-if="deployable"
                #actions
              >
                <Button
                  label="Deploy"
                  icon="az az-cloud-upload"
                  variant="outline"
                  size="small"
                  :loading="deploying"
                  @click="(event: MouseEvent) => emit('deploy', event)"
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
  </div>
</template>
