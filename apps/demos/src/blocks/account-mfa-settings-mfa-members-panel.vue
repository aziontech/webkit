<script setup lang="ts">
  import Alert from '@aziontech/ui/alert'
  import Avatar from '@aziontech/ui/avatar'
  import Button from '@aziontech/ui/button'
  import Card from '@aziontech/ui/card'
  import CollectionPreferences from '@aziontech/ui/collection-preferences'
  import DataTable from '@aziontech/ui/data-table'
  import DataTablePagination from '@aziontech/ui/data-table-pagination'
  import DropdownMenu, { type DropdownMenuItemValue } from '@aziontech/ui/dropdown-menu'
  import EmptyState from '@aziontech/ui/empty-state'
  import IconButton from '@aziontech/ui/icon-button'
  import PropertyFilter from '@aziontech/ui/property-filter'
  import StatusIndicator from '@aziontech/ui/status-indicator'
  import { type TableColumn, type TableExposed } from '@aziontech/ui/table'
  import TableCellActions from '@aziontech/ui/table-cell-actions'
  import TableCellTime from '@aziontech/ui/table-cell-time'
  import Tooltip from '@aziontech/ui/tooltip'
  import { type FilteringProperty, useCollection } from '@aziontech/ui/use-collection'
  import {
    type ResourceErrorInput,
    resourceErrorKind,
    resourceErrorMessage
  } from '@aziontech/ui/utils/resource-error'
  import { computed, ref } from 'vue'

  import { tablePreferences } from '../lib/table-preferences'
  import type { MfaSettingsMember } from './account-mfa-settings.vue'

  export interface MfaMembersPanelProps {
    /** The people the table lists. */
    items: MfaSettingsMember[]
    /** A request is in flight. */
    loading: boolean
    /** Why the MFA status could not load; empty when it loaded. */
    error: ResourceErrorInput
    /** A refresh is in flight over people already listed. */
    refreshing: boolean
  }

  const props = defineProps<MfaMembersPanelProps>()

  const emit = defineEmits<{
    refresh: [event: MouseEvent]
    retry: [event: MouseEvent]
    remind: [event: Event, id: string]
    reset: [event: Event, id: string]
  }>()

  type MemberRow = MfaSettingsMember & { status: string }

  const loadFailed = computed(() => Boolean(props.error))
  const errorKind = computed(() => resourceErrorKind(props.error))
  const errorMessage = computed(() => resourceErrorMessage(props.error))
  const errorState = computed(() =>
    errorKind.value === 'permission'
      ? {
          icon: 'az az-lock',
          title: "You can't view MFA status",
          description: "Ask an account owner for access to the members' MFA settings."
        }
      : {
          icon: 'az az-search',
          title: 'Account not found',
          description: 'This account no longer exists or you followed an old link.'
        }
  )

  const columns: TableColumn[] = [
    { accessorKey: 'name', header: 'Name', sortable: true, principal: true, hideable: false },
    { accessorKey: 'status', header: 'MFA', minWidth: 120, narrow: false },
    { accessorKey: 'method', header: 'Method', minWidth: 160, narrow: false },
    { accessorKey: 'since', header: 'Set up', minWidth: 160, narrow: false },
    { id: 'actions', type: 'action', hideable: false }
  ]
  const rows = computed(() =>
    props.items.map((member) => ({
      ...member,
      status: member.enabled ? 'Enabled' : 'Not set up'
    }))
  )
  const properties: FilteringProperty[] = [
    { key: 'name', label: 'Name' },
    { key: 'email', label: 'Email' },
    {
      key: 'status',
      label: 'MFA',
      options: [{ value: 'Enabled' }, { value: 'Not set up' }]
    },
    { key: 'method', label: 'Method', options: [{ value: 'Authenticator app' }] }
  ]

  const {
    paginationProps,
    tableProps,
    propertyFilterProps,
    preferencesProps,
    matchingItems,
    status,
    clearFilters
  } = useCollection({
    items: rows,
    columns,
    filtering: { fields: ['name', 'email', 'status', 'method'] },
    propertyFiltering: { properties },
    pagination: { pageSize: 10, pageSizeOptions: [10, 25, 50] },
    preferences: tablePreferences('account-mfa')
  })

  const membersTableEl = ref<TableExposed<MemberRow> | null>(null)
  const empty = computed<boolean>(
    () => !props.loading && (status.value === 'empty' || status.value === 'no-match')
  )
  const exportCsv = () => membersTableEl.value?.exportCsv({ filename: 'mfa-status.csv' })

  const onAction = (event: Event, value: DropdownMenuItemValue, row: MemberRow) => {
    if (value === 'reset') emit('reset', event, row.id)
    else if (value === 'remind') emit('remind', event, row.id)
  }
</script>

<template>
  <div
    :data-empty="empty || undefined"
    class="flex min-w-0 flex-col gap-(--layout-group-gap) data-[empty]:flex-1"
  >
    <header
      v-if="!loadFailed"
      class="flex flex-wrap items-start gap-(--layout-group-gap)"
    >
      <div class="flex min-w-0 grow basis-(--container-2xs)">
        <PropertyFilter
          v-bind="propertyFilterProps"
          placeholder="Filter people"
          aria-label="Filter people"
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

    <Alert
      v-if="loadFailed && errorKind === 'generic'"
      severity="danger"
    >
      {{ errorMessage }}
      <template #actions>
        <Button
          label="Retry"
          variant="secondary"
          size="small"
          @click="emit('retry', $event)"
        />
      </template>
    </Alert>
    <Card
      key="blocked"
      v-else-if="loadFailed"
      :padded="false"
      data-testid="account-mfa-settings__blocked"
      :data-type="errorKind"
    >
      <EmptyState
        size="medium"
        :icon="errorState.icon"
        :title="errorState.title"
        :description="errorState.description"
      />
    </Card>

    <Card
      key="card-2"
      v-else
      :padded="false"
      class="flex-1"
    >
      <template #default>
        <DataTable
          ref="membersTableEl"
          v-bind="tableProps"
          :loading="loading"
          sortable
          :bordered="false"
          aria-label="People and their MFA status"
        >
          <template #cell-name="{ row }">
            <div class="flex min-w-0 items-center gap-(--spacing-xs)">
              <Avatar
                :src="row.avatar"
                :alt="row.name"
                :label="row.name"
                size="small"
                variant="square"
              />
              <div class="flex min-w-0 flex-col">
                <span class="truncate text-body-sm text-(--text-default)">{{ row.name }}</span>
                <span class="truncate text-body-xs text-(--text-muted)">{{ row.email }}</span>
                <div
                  aria-hidden="true"
                  data-slot="narrow-summary"
                  class="mt-(--spacing-2xs) w-fit sm:hidden"
                >
                  <StatusIndicator
                    :label="row.status"
                    :severity="row.enabled ? 'success' : 'warning'"
                  />
                </div>
              </div>
            </div>
          </template>
          <template #cell-status="{ row }">
            <StatusIndicator
              :label="row.status"
              :severity="row.enabled ? 'success' : 'warning'"
            />
          </template>
          <template #cell-method="{ value }">
            <span class="truncate text-body-sm text-(--text-muted)">{{ value || '—' }}</span>
          </template>
          <template #cell-since="{ row }">
            <TableCellTime
              v-if="row.since"
              :value="row.since"
            />
            <span
              v-else
              class="text-body-sm text-(--text-muted)"
              >—</span
            >
          </template>
          <template #header-actions>
            <span class="sr-only">Actions</span>
          </template>
          <template #cell-actions="{ row }">
            <TableCellActions
              :name="row.name"
              @select="(event, value) => onAction(event, value, row)"
            >
              <DropdownMenu.Group :label="row.name">
                <DropdownMenu.Item
                  key="dropdown-menu.option-1"
                  v-if="row.enabled"
                  value="reset"
                  label="Reset MFA"
                />
                <DropdownMenu.Item
                  key="dropdown-menu.option-2"
                  v-else
                  value="remind"
                  label="Send setup reminder"
                />
              </DropdownMenu.Group>
            </TableCellActions>
          </template>
          <template #empty>
            <EmptyState
              size="small"
              icon="az az-search"
              title="No matching people"
              description="No person matches these filters."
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
  </div>
</template>
