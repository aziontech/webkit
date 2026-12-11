<script setup lang="ts">
  import Button from '@aziontech/ui/button'
  import Card from '@aziontech/ui/card'
  import CollectionPreferences from '@aziontech/ui/collection-preferences'
  import DataTable from '@aziontech/ui/data-table'
  import DataTablePagination from '@aziontech/ui/data-table-pagination'
  import DropdownMenu, { type DropdownMenuItemValue } from '@aziontech/ui/dropdown-menu'
  import EmptyState from '@aziontech/ui/empty-state'
  import IconButton from '@aziontech/ui/icon-button'
  import PropertyFilter from '@aziontech/ui/property-filter'
  import SettingsGroup from '@aziontech/ui/settings-group'
  import { type TableColumn, type TableExposed } from '@aziontech/ui/table'
  import TableCellActions from '@aziontech/ui/table-cell-actions'
  import TableCellCategory from '@aziontech/ui/table-cell-category'
  import TableCellStatus from '@aziontech/ui/table-cell-status'
  import TableCellTime from '@aziontech/ui/table-cell-time'
  import Tag from '@aziontech/ui/tag'
  import Tooltip from '@aziontech/ui/tooltip'
  import { type FilteringProperty, useCollection } from '@aziontech/ui/use-collection'
  import { computed, ref } from 'vue'

  import {
    bindingLabel,
    bindingPolicies,
    deploymentLabel,
    reachOptions,
    settingRows,
    type SettingsRowData,
    statusLabel,
    statusOptions
  } from './account-deployment-settings.deployment-policies'
  import {
    DEPLOYMENT_SETTINGS_COPY,
    type DeploymentSettingsCopy
  } from './account-deployment-settings.deployment-settings-copy'
  import type {
    DeploymentSettingsService,
    DeploymentSettingsSetting
  } from './account-deployment-settings.vue'

  export interface DeploymentSettingsTableProps {
    /** Every Deployment Setting of the account. */
    settingList: DeploymentSettingsSetting[]
    /** Every service and its environments. */
    serviceList: DeploymentSettingsService[]
    /** The page data is loading. */
    loading: boolean
    /** The first load is in flight. */
    firstLoad: boolean
    /** Copy that replaces the English defaults, key by key. */
    labels?: Partial<DeploymentSettingsCopy>
  }

  const props = withDefaults(defineProps<DeploymentSettingsTableProps>(), {
    labels: () => ({})
  })

  const emit = defineEmits<{
    refresh: [event: MouseEvent]
    action: [event: Event, value: DropdownMenuItemValue, row: SettingsRowData]
  }>()

  const copy = computed<DeploymentSettingsCopy>(() => ({
    ...DEPLOYMENT_SETTINGS_COPY,
    ...props.labels
  }))

  const rows = computed<SettingsRowData[]>(() =>
    settingRows(props.settingList, props.serviceList, copy.value)
  )

  const columns = computed<TableColumn[]>(() => [
    {
      accessorKey: 'name',
      header: copy.value.columnName,
      sortable: true,
      principal: true,
      hideable: false
    },
    { accessorKey: 'services', header: copy.value.columnServices, minWidth: 170 },
    { accessorKey: 'type', header: copy.value.columnType, sortable: true, minWidth: 110 },
    {
      accessorKey: 'bindingPolicy',
      header: copy.value.columnBindingPolicy,
      sortable: true,
      minWidth: 140
    },
    {
      accessorKey: 'deploymentPolicy',
      header: copy.value.columnDeploymentPolicy,
      sortable: true,
      minWidth: 160
    },
    { accessorKey: 'status', header: copy.value.columnStatus, sortable: true, minWidth: 110 },
    { accessorKey: 'updatedAt', header: copy.value.columnUpdatedAt, sortable: true, minWidth: 170 },
    { id: 'actions', type: 'action', hideable: false }
  ])

  const properties = computed<FilteringProperty[]>(() => [
    { key: 'name', label: copy.value.columnName },
    { key: 'reach', label: copy.value.filterReach, options: reachOptions(copy.value) },
    {
      key: 'bindingPolicy',
      label: copy.value.columnBindingPolicy,
      options: bindingPolicies(copy.value).map(({ value, label }) => ({ value, label }))
    },
    { key: 'status', label: copy.value.columnStatus, options: statusOptions(copy.value) }
  ])

  const {
    paginationProps,
    tableProps,
    propertyFilterProps,
    preferencesProps,
    matchingItems,
    clearFilters
  } = useCollection({
    items: rows,
    columns,
    filtering: { fields: ['name', 'description', 'reach', 'status'] },
    propertyFiltering: { properties },
    sorting: { defaultState: [{ desc: true, id: 'updatedAt' }] },
    pagination: { pageSize: 10, pageSizeOptions: [10, 25, 50] },
    preferences: {
      storageKey: 'deployment-settings',
      defaults: { columns: [{ id: 'type', visible: false }] }
    }
  })

  const settingsTableEl = ref<TableExposed<SettingsRowData> | null>(null)
  const exportCsv = () => settingsTableEl.value?.exportCsv({ filename: 'deployment-settings.csv' })

  const onAction = (event: Event, value: DropdownMenuItemValue, row: SettingsRowData) =>
    emit('action', event, value, row)
</script>

<template>
  <SettingsGroup
    :label="copy.tableLabel"
    anchor="deployment-settings"
    :hint="copy.tableHint"
  >
    <div class="flex min-w-0 flex-col gap-(--layout-group-gap)">
      <header class="flex flex-wrap items-start gap-(--layout-group-gap)">
        <div class="flex min-w-0 grow basis-(--container-2xs)">
          <PropertyFilter
            v-bind="propertyFilterProps"
            :placeholder="copy.filterPlaceholder"
            :aria-label="copy.filterPlaceholder"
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
              :loading="loading && !firstLoad"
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

      <Card :padded="false">
        <template #default>
          <DataTable
            ref="settingsTableEl"
            v-bind="tableProps"
            :loading="loading"
            sortable
            :bordered="false"
            :aria-label="copy.tableLabel"
          >
            <template #cell-name="{ row }">
              <span class="flex min-w-0 items-center gap-(--spacing-xs)">
                <span class="truncate">{{ row.name }}</span>
                <Tag
                  v-if="row.system"
                  :label="copy.typeSystem"
                  severity="neutral"
                  size="small"
                  class="shrink-0"
                />
              </span>
            </template>
            <template #cell-services="{ row }">
              <Tooltip
                :content="row.services.length ? row.services.join(' · ') : copy.noEnvironment"
              >
                <span
                  class="flex min-w-0 items-center gap-(--spacing-xs)"
                  tabindex="0"
                >
                  <Tag
                    v-if="row.reach === 'Shared'"
                    :label="copy.reachShared"
                    severity="warning"
                    size="small"
                    class="shrink-0"
                  />
                  <span
                    class="truncate"
                    dir="auto"
                    :data-unused="row.reach === 'Unused' || null"
                    >{{ copy.servicesCount(row.services.length) }}</span
                  >
                </span>
              </Tooltip>
            </template>
            <template #cell-type="{ value }">
              <TableCellCategory :label="value" />
            </template>
            <template #cell-bindingPolicy="{ value }">
              <span class="truncate">{{ bindingLabel(copy, value) }}</span>
            </template>
            <template #cell-deploymentPolicy="{ value }">
              <span class="truncate">{{ deploymentLabel(copy, value) }}</span>
            </template>
            <template #cell-status="{ value }">
              <TableCellStatus
                :label="statusLabel(copy, value)"
                :severity="value === 'Active' ? 'success' : 'neutral'"
              />
            </template>
            <template #cell-updatedAt="{ row }">
              <TableCellTime
                :value="row.updatedAt"
                :author="row.system ? '' : row.updatedBy"
              />
            </template>
            <template #header-actions>
              <span class="sr-only">{{ copy.actions }}</span>
            </template>
            <template #cell-actions="{ row }">
              <TableCellActions
                v-if="!row.system"
                :name="row.name"
                @select="(event, value) => onAction(event, value, row)"
              >
                <DropdownMenu.Group>
                  <DropdownMenu.Item
                    value="edit"
                    :label="copy.edit"
                  />
                  <DropdownMenu.Item
                    value="clone"
                    :label="copy.clone"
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
                :title="copy.noMatchingSettings"
                :description="copy.noMatchingSettingsDescription"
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
    </div>
  </SettingsGroup>
</template>
