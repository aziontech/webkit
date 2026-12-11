<script setup lang="ts">
  import Avatar from '@aziontech/ui/avatar'
  import Button from '@aziontech/ui/button'
  import Card from '@aziontech/ui/card'
  import CollectionPreferences from '@aziontech/ui/collection-preferences'
  import ConfirmDialog from '@aziontech/ui/confirm-dialog'
  import DataTable from '@aziontech/ui/data-table'
  import DataTablePagination from '@aziontech/ui/data-table-pagination'
  import DropdownMenu, { type DropdownMenuItemValue } from '@aziontech/ui/dropdown-menu'
  import EmptyState from '@aziontech/ui/empty-state'
  import IconButton from '@aziontech/ui/icon-button'
  import PageHeader from '@aziontech/ui/page-header'
  import PropertyFilter from '@aziontech/ui/property-filter'
  import StatusIndicator from '@aziontech/ui/status-indicator'
  import { type TableColumn, type TableExposed } from '@aziontech/ui/table'
  import TableCellActions from '@aziontech/ui/table-cell-actions'
  import TableCellLink from '@aziontech/ui/table-cell-link'
  import TableCellTags from '@aziontech/ui/table-cell-tags'
  import type { TagSeverity } from '@aziontech/ui/tag'
  import Tooltip from '@aziontech/ui/tooltip'
  import { type FilteringProperty, useCollection } from '@aziontech/ui/use-collection'
  import { type ResourceErrorInput } from '@aziontech/ui/utils/resource-error'
  import { computed, ref, watch } from 'vue'

  import { tablePreferences } from '../lib/table-preferences'
  import { sampleTeams } from './account-team-permissions.sample'
  import TeamsLoadError from './account-team-permissions-teams-load-error.vue'

  /** Whether a team grants its permissions. */
  export type TeamPermissionsStatus = 'Active' | 'Inactive'

  /** One team of the account. */
  export interface TeamPermissionsTeam {
    /** Stable key, used in the team's page link. */
    id: string
    /** Display name. */
    name: string
    /** One line under the name. */
    description: string
    /** Permission keys the team grants, such as applications.view. */
    permissions: string[]
    /** How many people belong to the team. */
    members: number
    /** Whether the team grants its permissions. */
    status: TeamPermissionsStatus
  }

  export interface TeamPermissionsProps {
    /** The teams to list; filtered, sorted and paged in the browser. Left out, the sample renders. */
    teams?: TeamPermissionsTeam[]
    /** A request is in flight: with no teams it is the first load, with teams a refresh. */
    loading?: boolean
    /** Why the teams could not load, as a message or a `ResourceError`: 403 shows the permission state, 404 not found, others a danger alert with Retry. */
    error?: ResourceErrorInput
  }

  const props = withDefaults(defineProps<TeamPermissionsProps>(), {
    teams: undefined,
    loading: false,
    error: ''
  })

  const emit = defineEmits<{
    refresh: [event: MouseEvent]
    retry: [event: MouseEvent]
    'row-action': [
      event: Event,
      payload: { value: DropdownMenuItemValue; team: TeamPermissionsTeam }
    ]
    delete: [event: MouseEvent, team: TeamPermissionsTeam]
  }>()

  type TeamRow = TeamPermissionsTeam & { permissionNames: string[] }

  const permissionLabels: Record<string, string> = {
    'applications.view': 'View applications',
    'applications.edit': 'Edit applications',
    'domains.view': 'View domains',
    'domains.edit': 'Edit domains',
    'firewall.view': 'View firewall',
    'firewall.edit': 'Edit firewall',
    'certificates.view': 'View certificates',
    'certificates.edit': 'Edit certificates',
    'storage.view': 'View storage',
    'storage.edit': 'Edit storage',
    'metrics.view': 'View metrics',
    'logs.view': 'View logs',
    'billing.view': 'View billing',
    'billing.edit': 'Edit billing',
    'users.view': 'View users',
    'users.edit': 'Edit users',
    'tokens.edit': 'Manage personal tokens'
  }
  const allPermissions = Object.keys(permissionLabels)

  const source = computed<TeamPermissionsTeam[]>(
    () => props.teams ?? (props.loading || props.error ? [] : sampleTeams)
  )
  const items = ref<TeamPermissionsTeam[]>([])
  watch(
    source,
    (next) => {
      items.value = [...next]
    },
    { immediate: true }
  )

  const rows = computed<TeamRow[]>(() =>
    items.value.map((team) => ({
      ...team,
      permissionNames: team.permissions.map((id) => permissionLabels[id] ?? id)
    }))
  )

  const columns: TableColumn[] = [
    { accessorKey: 'name', header: 'Name', sortable: true, principal: true, hideable: false },
    { accessorKey: 'permissionNames', header: 'Permissions', grow: 2 },
    { accessorKey: 'members', header: 'Members', sortable: true, minWidth: 100 },
    { accessorKey: 'status', header: 'Status', minWidth: 110, narrow: false },
    { id: 'actions', type: 'action', hideable: false }
  ]

  const properties = computed<FilteringProperty[]>(() => [
    { key: 'name', label: 'Name' },
    { key: 'description', label: 'Description' },
    {
      key: 'status',
      label: 'Status',
      options: [...new Set(rows.value.map((row) => row.status))].sort().map((value) => ({ value }))
    }
  ])

  const {
    paginationProps,
    tableProps,
    propertyFilterProps,
    preferencesProps,
    status,
    matchingItems,
    clearFilters
  } = useCollection({
    items: rows,
    columns,
    filtering: { fields: ['name', 'description', 'status'] },
    propertyFiltering: { properties },
    pagination: { pageSize: 10, pageSizeOptions: [10, 25, 50] },
    preferences: tablePreferences('account-teams')
  })

  const teamsTableEl = ref<TableExposed<TeamRow> | null>(null)
  const exportCsv = () => teamsTableEl.value?.exportCsv({ filename: 'teams.csv' })

  const statusSeverity = (value: TeamPermissionsStatus): TagSeverity =>
    value === 'Active' ? 'success' : 'neutral'

  const loadFailed = computed(() => Boolean(props.error))
  const refreshing = computed(() => props.loading && items.value.length > 0)
  const noRows = computed(
    () => !props.loading && (status.value === 'empty' || status.value === 'no-match')
  )

  const pending = ref<TeamPermissionsTeam | null>(null)
  const deleteOpen = ref(false)

  const onAction = (event: Event, value: DropdownMenuItemValue, row: TeamRow) => {
    const team = items.value.find((item) => item.id === row.id)
    if (!team) return
    if (value === 'delete') {
      pending.value = team
      deleteOpen.value = true
      return
    }
    emit('row-action', event, { value, team })
  }

  const onRowOpen = (event: MouseEvent | KeyboardEvent, row: TeamRow) => {
    if (event instanceof KeyboardEvent) onAction(event, 'edit', row)
  }

  const remove = (event: MouseEvent) => {
    const team = pending.value
    if (!team) return
    items.value = items.value.filter((item) => item.id !== team.id)
    deleteOpen.value = false
    emit('delete', event, team)
  }
</script>

<template>
  <div class="layout-boundary flex flex-1 flex-col">
    <div class="layout-column flex min-h-full flex-1 flex-col">
      <PageHeader
        title="Teams and permissions"
        description="A team is a named set of permissions. A person's role decides what they can do on the account; their teams decide which resources they reach."
      >
        <template #actions>
          <Button
            label="Documentation"
            aria-label="Documentation (opens in a new tab)"
            icon="az az-book"
            variant="outline"
            size="medium"
            href="https://example.com/docs/teams"
            target="_blank"
          />
          <Button
            label="Create team"
            icon="az az-plus"
            variant="primary"
            size="medium"
            href="/account/teams/new"
          />
        </template>
      </PageHeader>

      <section class="layout-section-start flex min-w-0 flex-1 flex-col gap-(--layout-group-gap)">
        <header
          v-if="!loadFailed && (loading || status !== 'empty')"
          class="flex flex-wrap items-start gap-(--layout-group-gap)"
        >
          <div class="flex min-w-0 grow basis-(--container-2xs)">
            <PropertyFilter
              v-bind="propertyFilterProps"
              placeholder="Filter teams"
              aria-label="Filter teams"
            />
          </div>
          <div class="flex shrink-0 flex-wrap items-center gap-(--spacing-xs)">
            <Tooltip
              content="Refresh"
              class="shrink-0"
            >
              <IconButton
                icon="az az-refresh"
                variant="outline"
                size="medium"
                :loading="refreshing"
                aria-label="Refresh"
                @click="emit('refresh', $event)"
              />
            </Tooltip>
            <Tooltip
              content="Download CSV"
              class="shrink-0"
            >
              <IconButton
                icon="az az-download"
                variant="outline"
                size="medium"
                :disabled="!matchingItems.length"
                aria-label="Download CSV"
                @click="exportCsv"
              />
            </Tooltip>
            <CollectionPreferences
              v-bind="preferencesProps"
              title="Table preferences"
            />
          </div>
        </header>

        <section
          :data-empty="noRows || undefined"
          class="flex min-h-0 flex-col data-[empty]:flex-1"
        >
          <TeamsLoadError
            v-if="loadFailed"
            key="blocked"
            :error="error"
            @retry="(event) => emit('retry', event)"
          />

          <Card
            key="card-1"
            v-else-if="!loading && status === 'empty'"
            :padded="false"
            class="flex-1"
          >
            <template #default>
              <EmptyState
                size="medium"
                class="flex-1"
                icon="az az-users"
                title="No teams yet"
                description="Create a team for each role in your organization, then add people to it."
              >
                <template #actions>
                  <Button
                    label="Create team"
                    icon="az az-plus"
                    variant="secondary"
                    size="small"
                    href="/account/teams/new"
                  />
                </template>
              </EmptyState>
            </template>
          </Card>

          <Card
            key="card-2"
            v-else
            :padded="false"
            class="flex-1"
          >
            <template #default>
              <DataTable
                ref="teamsTableEl"
                v-bind="tableProps"
                :loading="loading"
                sortable
                :bordered="false"
                aria-label="Teams"
                @row-click="onRowOpen"
                @row-remove="(event, row) => onAction(event, 'delete', row)"
              >
                <template #cell-name="{ row }">
                  <div class="flex min-w-0 items-center gap-(--spacing-xs)">
                    <Avatar
                      :label="row.name"
                      size="small"
                      variant="square"
                    />
                    <div class="flex min-w-0 flex-col">
                      <TableCellLink
                        :label="row.name"
                        :href="`/account/teams/${row.id}`"
                        destination="Team settings"
                      />
                      <span class="truncate text-body-xs text-(--text-muted)">{{
                        row.description
                      }}</span>
                      <div
                        aria-hidden="true"
                        data-slot="narrow-summary"
                        class="mt-(--spacing-2xs) sm:hidden"
                      >
                        <StatusIndicator
                          :label="row.status"
                          :severity="statusSeverity(row.status)"
                        />
                      </div>
                    </div>
                  </div>
                </template>
                <template #cell-permissionNames="{ value }">
                  <TableCellTags
                    :items="value.length < allPermissions.length ? value : ['All permissions']"
                  />
                </template>
                <template #cell-members="{ value }">
                  <span class="tabular-nums">{{ value }}</span>
                </template>
                <template #cell-status="{ value }">
                  <StatusIndicator
                    :label="value"
                    :severity="statusSeverity(value)"
                  />
                </template>
                <template #header-actions>
                  <span class="sr-only">Actions</span>
                </template>
                <template #cell-actions="{ row }">
                  <TableCellActions
                    :name="row.name"
                    @select="(event, value) => onAction(event, value, row)"
                  >
                    <DropdownMenu.Group>
                      <DropdownMenu.Item
                        value="edit"
                        label="Edit"
                      />
                      <DropdownMenu.Item
                        value="duplicate"
                        label="Duplicate"
                      />
                    </DropdownMenu.Group>
                    <DropdownMenu.Group>
                      <DropdownMenu.Item
                        value="delete"
                        label="Delete"
                        severity="danger"
                      />
                    </DropdownMenu.Group>
                  </TableCellActions>
                </template>
                <template #empty>
                  <EmptyState
                    size="small"
                    icon="az az-search"
                    title="No matching teams"
                    description="No team matches these filters."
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
    </div>

    <ConfirmDialog
      v-model:open="deleteOpen"
      title="Delete team"
      :description="
        pending?.members
          ? `The ${pending.members} members of “${pending.name}” lose the permissions it grants, unless another team grants them.`
          : `“${pending?.name ?? ''}” has no members. Deleting it removes it from this list.`
      "
      confirm-label="Delete team"
      size="small"
      @confirm="remove"
    />
  </div>
</template>
