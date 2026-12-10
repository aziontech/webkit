<script setup lang="ts">
  import Button from '@aziontech/ui/button'
  import Card from '@aziontech/ui/card'
  import CollectionPreferences from '@aziontech/ui/collection-preferences'
  import type { TableColumn, TableExposed } from '@aziontech/ui/data-table'
  import DataTable from '@aziontech/ui/data-table'
  import DataTablePagination from '@aziontech/ui/data-table-pagination'
  import DropdownMenu, { type DropdownMenuItemValue } from '@aziontech/ui/dropdown-menu'
  import EmptyState from '@aziontech/ui/empty-state'
  import IconButton from '@aziontech/ui/icon-button'
  import PropertyFilter from '@aziontech/ui/property-filter'
  import TableCellActions from '@aziontech/ui/table-cell-actions'
  import TableCellId from '@aziontech/ui/table-cell-id'
  import TableCellLink from '@aziontech/ui/table-cell-link'
  import TableCellTime from '@aziontech/ui/table-cell-time'
  import Tooltip from '@aziontech/ui/tooltip'
  import { useCollection } from '@aziontech/ui/use-collection'
  import { computed, ref } from 'vue'

  import { VARIABLES_COPY, type VariablesCopy } from '../lib/variables-copy'
  import { SECRET_MASK, type VariablesRow } from '../lib/variables-rows'
  import { scopeSummary } from '../lib/variables-scope'

  export interface VariablesListProps {
    /** The rows to list; filtered, sorted and paged in the browser. */
    rows: VariablesRow[]
    /** The list is loading or refreshing. */
    loading?: boolean
    /** Copy that replaces the English defaults, key by key. */
    labels?: Partial<VariablesCopy>
  }

  const props = withDefaults(defineProps<VariablesListProps>(), {
    loading: false,
    labels: () => ({})
  })

  const emit = defineEmits<{
    refresh: [event: MouseEvent]
    create: []
    'row-action': [event: Event, value: DropdownMenuItemValue, row: VariablesRow]
  }>()

  const copy = computed<VariablesCopy>(() => ({ ...VARIABLES_COPY, ...props.labels }))

  const columns = computed<TableColumn[]>(() => [
    {
      accessorKey: 'key',
      header: copy.value.columnKey,
      sortable: true,
      principal: true,
      hideable: false,
      frozen: 'start'
    },
    { accessorKey: 'id', header: copy.value.columnId, minWidth: 80 },
    { accessorKey: 'value', header: copy.value.columnValue, grow: 2, minWidth: 120 },
    { accessorKey: 'scope', header: copy.value.columnScope, minWidth: 80 },
    {
      accessorKey: 'lastModified',
      header: copy.value.columnLastModified,
      sortable: true,
      minWidth: 80
    },
    { id: 'actions', type: 'action', hideable: false }
  ])

  const properties = computed(() => [
    { key: 'key', label: copy.value.columnKey },
    {
      key: 'lastEditor',
      label: copy.value.filterAuthor,
      options: [...new Set(props.rows.map((variable) => variable.lastEditor))].map((value) => ({
        value
      }))
    },
    {
      key: 'type',
      label: copy.value.filterType,
      options: [{ value: copy.value.typePlain }, { value: copy.value.typeSecret }]
    }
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
  } = useCollection({
    items: () => props.rows,
    columns: () => columns.value,
    filtering: { fields: ['key', 'id', 'lastEditor', 'type'] },
    propertyFiltering: { properties },
    pagination: { pageSize: 10, pageSizeOptions: [10, 25, 50] },
    preferences: {
      storageKey: 'variables-table',
      defaults: { columns: [{ id: 'id', visible: false }] }
    },
    url: true
  })

  const tableEl = ref<TableExposed<VariablesRow> | null>(null)
  const exportCsv = () => tableEl.value?.exportCsv({ filename: 'variables.csv' })

  const displayValue = (row: VariablesRow) => (row.secret ? SECRET_MASK : row.value)

  const onRowOpen = (event: MouseEvent | KeyboardEvent, row: VariablesRow) => {
    if (event instanceof KeyboardEvent) emit('row-action', event, 'edit', row)
  }
</script>

<template>
  <section class="layout-section-start flex min-w-0 flex-col gap-(--layout-section-gap)">
    <section class="flex min-w-0 flex-col gap-(--layout-group-gap)">
      <header class="flex items-start gap-(--layout-group-gap)">
        <div class="flex min-w-0 grow">
          <PropertyFilter
            v-bind="propertyFilterProps"
            :placeholder="copy.filterPlaceholder"
            :aria-label="copy.filterAriaLabel"
          />
        </div>
        <div class="flex shrink-0 items-center gap-(--spacing-xs)">
          <Tooltip
            :content="copy.refresh"
            class="shrink-0"
          >
            <IconButton
              icon="az az-refresh"
              variant="outline"
              size="medium"
              :loading="loading"
              :aria-label="copy.refresh"
              @click="(event) => emit('refresh', event)"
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

      <section class="flex min-h-0 flex-col">
        <Card
          v-if="status === 'empty' && !loading"
          key="first-use"
          :padded="false"
        >
          <template #default>
            <EmptyState
              size="medium"
              icon="az az-key"
              :title="copy.emptyTitle"
              :description="copy.emptyDescription"
            >
              <template #actions>
                <div class="flex flex-wrap items-center justify-center gap-(--spacing-xs)">
                  <Button
                    :label="copy.createVariable"
                    icon="az az-plus"
                    variant="secondary"
                    size="small"
                    @click="emit('create')"
                  />
                  <Button
                    :label="copy.documentation"
                    :aria-label="copy.documentationAriaLabel"
                    icon="az az-book"
                    variant="outline"
                    size="small"
                    href="https://example.com/docs/variables"
                    target="_blank"
                  />
                </div>
              </template>
            </EmptyState>
          </template>
        </Card>
        <Card
          v-else
          key="table"
          :padded="false"
        >
          <template #default>
            <DataTable
              ref="tableEl"
              v-bind="tableProps"
              :loading="(loading || fetching) && rows.length === 0"
              sortable
              :bordered="false"
              @row-click="onRowOpen"
              @row-remove="(event, row) => emit('row-action', event, 'delete', row)"
            >
              <template #cell-key="{ value }">
                <div class="flex min-w-0 items-center gap-(--spacing-xs)">
                  <i
                    class="az az-key shrink-0 text-body-lg text-(--text-muted)"
                    aria-hidden="true"
                  />
                  <span
                    class="min-w-0 truncate text-start"
                    dir="ltr"
                    >{{ value }}</span
                  >
                </div>
              </template>

              <template #cell-id="{ value }">
                <TableCellId
                  :value="value"
                  :resource="copy.idResource"
                />
              </template>

              <template #cell-value="{ row }">
                <TableCellLink
                  :label="displayValue(row)"
                  :copyable="!row.secret"
                  :copy-value="row.value"
                />
              </template>

              <template #cell-lastModified="{ row, value }">
                <TableCellTime
                  :value="value"
                  :author="row.lastEditor"
                  :avatar-src="row.lastEditorAvatar || undefined"
                />
              </template>

              <template #cell-scope="{ value }">
                <div class="flex min-w-0 flex-col gap-(--spacing-2xs)">
                  <span
                    v-for="item in scopeSummary(copy, value)"
                    :key="item.label"
                    class="truncate whitespace-nowrap"
                  >
                    {{ item.label }}
                    <span
                      v-if="item.detail"
                      class="text-(--text-muted)"
                      >{{ item.detail }}</span
                    >
                  </span>
                </div>
              </template>

              <template #cell-actions="{ row }">
                <TableCellActions
                  :name="row.key"
                  @select="(event, value) => emit('row-action', event, value, row)"
                >
                  <DropdownMenu.Group>
                    <DropdownMenu.Item
                      value="edit"
                      :label="copy.edit"
                    >
                      <template #leading>
                        <i
                          class="az az-pencil"
                          aria-hidden="true"
                        />
                      </template>
                    </DropdownMenu.Item>
                    <DropdownMenu.Item
                      value="duplicate"
                      :label="copy.clone"
                    >
                      <template #leading>
                        <i
                          class="az az-copy"
                          aria-hidden="true"
                        />
                      </template>
                    </DropdownMenu.Item>
                  </DropdownMenu.Group>

                  <DropdownMenu.Group>
                    <DropdownMenu.Item
                      value="delete"
                      :label="copy.delete"
                      severity="danger"
                    >
                      <template #leading>
                        <i
                          class="az az-trash"
                          aria-hidden="true"
                        />
                      </template>
                    </DropdownMenu.Item>
                  </DropdownMenu.Group>
                </TableCellActions>
              </template>

              <template #empty>
                <EmptyState
                  size="medium"
                  icon="az az-filter-off"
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
    </section>
  </section>
</template>
