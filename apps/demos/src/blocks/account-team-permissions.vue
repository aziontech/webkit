<script setup lang="ts">
  import Alert from '@aziontech/ui/alert'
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
  import { type TableColumn, type TableExposed } from '@aziontech/ui/table'
  import TableCellActions from '@aziontech/ui/table-cell-actions'
  import TableCellLink from '@aziontech/ui/table-cell-link'
  import TableCellStatus from '@aziontech/ui/table-cell-status'
  import TableCellTags from '@aziontech/ui/table-cell-tags'
  import type { TagSeverity } from '@aziontech/ui/tag'
  import Tooltip from '@aziontech/ui/tooltip'
  import { type FilteringProperty, useCollection } from '@aziontech/ui/use-collection'
  import { computed, ref, watch } from 'vue'

  import { sampleTeams } from './account-team-permissions.sample'
  import { allPermissions, permissionLabel } from './account-team-permissions.team-form'
  import { TEAM_PERMISSIONS_COPY, type TeamPermissionsCopy } from './account-team-permissions.team-permissions-copy'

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

  /** The page's own copy; any key replaces the English default. */
  export type TeamPermissionsLabels = Partial<TeamPermissionsCopy>

  export interface TeamPermissionsProps {
    /** The teams to list; filtered, sorted and paged in the browser. Left out, the sample renders. */
    teams?: TeamPermissionsTeam[]
    /** A request is in flight: with no teams it is the first load, with teams a refresh. */
    loading?: boolean
    /** Why the teams could not load; a danger alert with Retry replaces the table. */
    error?: string
    /** Copy that replaces the English defaults, key by key. */
    labels?: TeamPermissionsLabels
  }

  const props = withDefaults(defineProps<TeamPermissionsProps>(), {
    teams: undefined,
    loading: false,
    error: '',
    labels: () => ({})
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

  const copy = computed<TeamPermissionsCopy>(() => ({ ...TEAM_PERMISSIONS_COPY, ...props.labels }))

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
      permissionNames: team.permissions.map((id) => permissionLabel(copy.value, id))
    }))
  )

  const columns = computed<TableColumn[]>(() => [
    {
      accessorKey: 'name',
      header: copy.value.columnName,
      sortable: true,
      principal: true,
      hideable: false
    },
    { accessorKey: 'permissionNames', header: copy.value.columnPermissions, grow: 2 },
    { accessorKey: 'members', header: copy.value.columnMembers, sortable: true, minWidth: 100 },
    { accessorKey: 'status', header: copy.value.columnStatus, minWidth: 110, narrow: false },
    { id: 'actions', type: 'action', hideable: false }
  ])

  const properties = computed<FilteringProperty[]>(() => [
    { key: 'name', label: copy.value.columnName },
    { key: 'description', label: copy.value.columnDescription },
    {
      key: 'status',
      label: copy.value.columnStatus,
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
    preferences: { storageKey: 'account-teams' }
  })

  const teamsTableEl = ref<TableExposed<TeamRow> | null>(null)
  const exportCsv = () => teamsTableEl.value?.exportCsv({ filename: 'teams.csv' })

  const statusSeverity = (value: TeamPermissionsStatus): TagSeverity =>
    value === 'Active' ? 'success' : 'neutral'
  const statusLabel = (value: TeamPermissionsStatus) =>
    value === 'Active' ? copy.value.statusActive : copy.value.statusInactive

  const loadFailed = computed(() => props.error !== '')
  const refreshing = computed(() => props.loading && items.value.length > 0)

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
  <div
    data-block="account/account-team-permissions"
    class="layout-boundary"
  >
    <div class="layout-column flex flex-col">
      <PageHeader
        :title="copy.title"
        :description="copy.description"
      >
        <template #actions>
          <Button
            :label="copy.documentation"
            :aria-label="copy.documentationLabel"
            icon="az az-book"
            variant="outline"
            size="medium"
            href="https://example.com/docs/teams"
            target="_blank"
          />
          <Button
            :label="copy.createTeam"
            icon="az az-plus"
            variant="primary"
            size="medium"
            href="/settings/teams/new"
          />
        </template>
      </PageHeader>

      <section class="layout-section-start flex min-w-0 flex-col gap-(--layout-group-gap)">
        <header
          v-if="!loadFailed && (loading || status !== 'empty')"
          class="flex flex-wrap items-start gap-(--layout-group-gap)"
        >
          <div class="flex min-w-0 grow basis-(--container-2xs)">
            <PropertyFilter
              v-bind="propertyFilterProps"
              :placeholder="copy.filterPlaceholder"
              :aria-label="copy.filterLabel"
            />
          </div>
          <div class="flex shrink-0 flex-wrap items-center gap-(--spacing-xs)">
            <Tooltip
              :content="copy.refresh"
              class="shrink-0"
            >
              <IconButton
                icon="az az-refresh"
                variant="outline"
                size="medium"
                :loading="refreshing"
                :aria-label="copy.refresh"
                @click="emit('refresh', $event)"
              />
            </Tooltip>
            <Tooltip
              :content="copy.downloadCsv"
              class="shrink-0"
            >
              <IconButton
                icon="az az-download"
                variant="outline"
                size="medium"
                :disabled="!matchingItems.length"
                :aria-label="copy.downloadCsv"
                @click="exportCsv"
              />
            </Tooltip>
            <CollectionPreferences
              v-bind="preferencesProps"
              :title="copy.tablePreferences"
            />
          </div>
        </header>

        <Alert
          v-if="loadFailed"
          severity="danger"
        >
          {{ error }}
          <template #actions>
            <Button
              :label="copy.retry"
              variant="secondary"
              size="small"
              @click="emit('retry', $event)"
            />
          </template>
        </Alert>

        <Card
          key="card-1"
          v-else-if="!loading && status === 'empty'"
          :padded="false"
        >
          <template #default>
            <EmptyState
              size="medium"
              icon="az az-users"
              :title="copy.emptyTitle"
              :description="copy.emptyDescription"
            >
              <template #actions>
                <Button
                  :label="copy.createTeam"
                  icon="az az-plus"
                  variant="secondary"
                  size="small"
                  href="/settings/teams/new"
                />
              </template>
            </EmptyState>
          </template>
        </Card>

        <Card
          key="card-2"
          v-else
          :padded="false"
        >
          <template #default>
            <DataTable
              ref="teamsTableEl"
              v-bind="tableProps"
              :loading="loading"
              sortable
              :bordered="false"
              :aria-label="copy.tableLabel"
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
                      :href="`/settings/teams/${row.id}`"
                      :destination="copy.teamSettings"
                    />
                    <span class="truncate text-body-xs text-(--text-muted)">{{
                      row.description
                    }}</span>
                    <div
                      aria-hidden="true"
                      data-slot="narrow-summary"
                      class="mt-(--spacing-2xs) sm:hidden"
                    >
                      <TableCellStatus
                        :label="statusLabel(row.status)"
                        :severity="statusSeverity(row.status)"
                      />
                    </div>
                  </div>
                </div>
              </template>
              <template #cell-permissionNames="{ value }">
                <TableCellTags
                  v-if="value.length < allPermissions.length"
                  :items="value"
                />
                <span
                  v-else
                  class="text-body-sm text-(--text-default)"
                  >{{ copy.allPermissions }}</span
                >
              </template>
              <template #cell-members="{ value }">
                <span class="tabular-nums">{{ value }}</span>
              </template>
              <template #cell-status="{ value }">
                <TableCellStatus
                  :label="statusLabel(value)"
                  :severity="statusSeverity(value)"
                />
              </template>
              <template #header-actions>
                <span class="sr-only">{{ copy.columnActions }}</span>
              </template>
              <template #cell-actions="{ row }">
                <TableCellActions
                  :name="row.name"
                  @select="(event, value) => onAction(event, value, row)"
                >
                  <DropdownMenu.Group>
                    <DropdownMenu.Item
                      value="edit"
                      :label="copy.edit"
                    />
                    <DropdownMenu.Item
                      value="duplicate"
                      :label="copy.duplicate"
                    />
                  </DropdownMenu.Group>
                  <DropdownMenu.Group>
                    <DropdownMenu.Item
                      value="delete"
                      :label="copy.delete"
                      severity="danger"
                    />
                  </DropdownMenu.Group>
                </TableCellActions>
              </template>
              <template #empty>
                <EmptyState
                  size="small"
                  icon="az az-search"
                  :title="copy.noMatchTitle"
                  :description="copy.noMatchDescription"
                >
                  <template #actions>
                    <Button
                      :label="copy.clearFilters"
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
    </div>

    <ConfirmDialog
      v-model:open="deleteOpen"
      :title="copy.deleteTitle"
      :description="
        pending?.members
          ? copy.deleteMembersDescription(pending.members, pending.name)
          : copy.deleteEmptyDescription(pending?.name ?? '')
      "
      :confirm-label="copy.deleteConfirm"
      size="small"
      @confirm="remove"
    />
  </div>
</template>
