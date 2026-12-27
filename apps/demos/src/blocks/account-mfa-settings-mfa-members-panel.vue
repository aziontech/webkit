<script setup lang="ts">
  import Alert from '@aziontech/ui/alert'
  import Avatar from '@aziontech/ui/avatar'
  import Button from '@aziontech/ui/button'
  import Card from '@aziontech/ui/card'
  import CollectionControls from '@aziontech/ui/collection-controls'
  import DataTable from '@aziontech/ui/data-table'
  import DataTablePagination from '@aziontech/ui/data-table-pagination'
  import DropdownMenu, { type DropdownMenuItemValue } from '@aziontech/ui/dropdown-menu'
  import EmptyState from '@aziontech/ui/empty-state'
  import ListState from '@aziontech/ui/list-state'
  import { type TableColumn, type TableExposed } from '@aziontech/ui/table'
  import TableCellActions from '@aziontech/ui/table-cell-actions'
  import TableCellStatus from '@aziontech/ui/table-cell-status'
  import TableCellTime from '@aziontech/ui/table-cell-time'
  import { type FilteringProperty, useCollection } from '@aziontech/ui/use-collection'
  import {
    type ResourceErrorInput,
    resourceErrorKind,
    resourceErrorMessage
  } from '@aziontech/ui/utils/resource-error'
  import { computed, ref } from 'vue'

  import { MFA_SETTINGS_COPY, type MfaSettingsCopy } from './account-mfa-settings.mfa-settings-copy'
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
    /** Copy that replaces the English defaults, key by key. */
    labels?: Partial<MfaSettingsCopy>
  }

  const props = withDefaults(defineProps<MfaMembersPanelProps>(), {
    labels: () => ({})
  })

  const emit = defineEmits<{
    refresh: [event: MouseEvent]
    retry: [event: MouseEvent]
    remind: [event: Event, id: string]
    reset: [event: Event, id: string]
  }>()

  type MemberRow = MfaSettingsMember & { status: string }

  const copy = computed<MfaSettingsCopy>(() => ({ ...MFA_SETTINGS_COPY, ...props.labels }))

  const loadFailed = computed(() => Boolean(props.error))
  const errorKind = computed(() => resourceErrorKind(props.error))
  const errorMessage = computed(() => resourceErrorMessage(props.error))
  const errorState = computed(() =>
    errorKind.value === 'permission'
      ? {
          icon: 'az az-lock',
          title: copy.value.permissionTitle,
          description: copy.value.permissionDescription
        }
      : {
          icon: 'az az-search',
          title: copy.value.notFoundTitle,
          description: copy.value.notFoundDescription
        }
  )

  const columns = computed<TableColumn[]>(() => [
    {
      accessorKey: 'name',
      header: copy.value.name,
      sortable: true,
      principal: true,
      hideable: false
    },
    { accessorKey: 'status', header: copy.value.mfa, minWidth: 120, narrow: false },
    { accessorKey: 'method', header: copy.value.method, minWidth: 160, narrow: false },
    { accessorKey: 'since', header: copy.value.setUp, minWidth: 160, narrow: false },
    { id: 'actions', type: 'action', hideable: false }
  ])
  const rows = computed(() =>
    props.items.map((member) => ({
      ...member,
      status: member.enabled ? copy.value.enabled : copy.value.notSetUp
    }))
  )
  const properties = computed<FilteringProperty[]>(() => [
    { key: 'name', label: copy.value.name },
    { key: 'email', label: copy.value.email },
    {
      key: 'status',
      label: copy.value.mfa,
      options: [{ value: copy.value.enabled }, { value: copy.value.notSetUp }]
    },
    { key: 'method', label: copy.value.method, options: [{ value: 'Authenticator app' }] }
  ])

  const {
    paginationProps,
    tableProps,
    propertyFilterProps,
    preferencesProps,
    status,
    clearFilters,
    filtersActive
  } = useCollection({
    items: rows,
    columns,
    filtering: { fields: ['name', 'email', 'status', 'method'] },
    propertyFiltering: { properties },
    pagination: { pageSize: 10, pageSizeOptions: [10, 25, 50] },
    preferences: { storageKey: 'account-mfa' }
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
    <CollectionControls
      v-if="!loadFailed"
      :property-filter-props="propertyFilterProps"
      :preferences-props="preferencesProps"
      :label="copy.filterAriaLabel"
      :loading="refreshing"
      :show-clear="false"
      @refresh="(event: MouseEvent) => emit('refresh', event)"
      @download="exportCsv"
    />

    <Alert
      v-if="loadFailed && errorKind === 'generic'"
      severity="danger"
    >
      {{ errorMessage }}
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
          :aria-label="copy.tableAriaLabel"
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
                  <TableCellStatus
                    :label="row.status"
                    :severity="row.enabled ? 'success' : 'warning'"
                  />
                </div>
              </div>
            </div>
          </template>
          <template #cell-status="{ row }">
            <TableCellStatus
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
            <span class="sr-only">{{ copy.actions }}</span>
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
                  :label="copy.resetMfa"
                />
                <DropdownMenu.Item
                  key="dropdown-menu.option-2"
                  v-else
                  value="remind"
                  :label="copy.sendReminder"
                />
              </DropdownMenu.Group>
            </TableCellActions>
          </template>
          <template #empty>
            <ListState
              size="medium"
              :count="tableProps.data.length"
              :filtered="filtersActive"
              :empty-title="copy.emptyTitle"
              :empty-description="copy.emptyDescription"
              :no-match="copy.noMatchTitle"
              :no-match-description="copy.noMatchDescription"
            >
              <template #no-match-actions>
                <Button
                  :label="copy.clearFilters"
                  variant="secondary"
                  size="small"
                  @click="clearFilters"
                />
              </template>
            </ListState>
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
