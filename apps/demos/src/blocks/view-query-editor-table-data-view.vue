<script setup lang="ts">
  import Alert from '@aziontech/ui/alert'
  import Button from '@aziontech/ui/button'
  import DataTable, { type TableColumn } from '@aziontech/ui/data-table'
  import DataTablePagination from '@aziontech/ui/data-table-pagination'
  import EmptyState from '@aziontech/ui/empty-state'
  import IconButton from '@aziontech/ui/icon-button'
  import Input from '@aziontech/ui/input'
  import ListState from '@aziontech/ui/list-state'
  import SelectionBar from '@aziontech/ui/selection-bar'
  import Tooltip from '@aziontech/ui/tooltip'
  import { useShortcuts, useShortcutsEnabled } from '@aziontech/ui/use-shortcuts'
  import { computed, nextTick, ref } from 'vue'

  import { QUERY_EDITOR_COPY, type QueryEditorCopy } from './view-query-editor.query-editor-copy'
  import type { QueryEditorRow, QueryEditorTable } from './view-query-editor.types'

  export interface TableDataViewProps {
    /** The table whose rows the view shows. */
    table: QueryEditorTable
    /** The rows are loading: the table shows its loading state. */
    loading?: boolean
    /** Why the rows could not load; a danger alert with Try again replaces them. */
    error?: string
    /** The row filter the view opens with. */
    defaultFilter?: string
    /** Why inserting a row is unavailable; set, Insert stays focusable, disabled, with this text as its reason. */
    insertRowDisabledReason?: string
    /** Why importing a CSV file is unavailable; set, Import stays focusable, disabled, with this text as its reason, and a dropped file is ignored. */
    importCsvDisabledReason?: string
    /** Copy that replaces the English defaults, key by key. */
    labels?: Partial<QueryEditorCopy>
  }

  const props = withDefaults(defineProps<TableDataViewProps>(), {
    loading: false,
    error: '',
    defaultFilter: '',
    insertRowDisabledReason: '',
    importCsvDisabledReason: '',
    labels: () => ({})
  })

  const emit = defineEmits<{
    refresh: [event: MouseEvent]
    retry: [event: MouseEvent]
    'insert-row': [event: MouseEvent, table: QueryEditorTable]
    'import-csv': [event: Event, table: QueryEditorTable]
    'delete-row': [event: MouseEvent, row: QueryEditorRow]
    'delete-selected': []
  }>()

  /** The selected rows, by row key. */
  const selectedKeys = defineModel<string[]>('selectedKeys', { required: true })

  const copy = computed<QueryEditorCopy>(() => ({ ...QUERY_EDITOR_COPY, ...props.labels }))
  const gridEl = ref<HTMLElement | null>(null)

  const clearSelection = async () => {
    selectedKeys.value = []
    await nextTick()
    gridEl.value?.querySelector<HTMLElement>('table input[type="checkbox"]')?.focus()
  }

  const { enabled: shortcutsEnabled } = useShortcutsEnabled()
  const rowFilter = ref(props.defaultFilter)
  const searchEl = ref<InstanceType<typeof Input> | null>(null)
  useShortcuts({
    keys: '/',
    label: copy.value.focusSearch,
    element: () => (searchEl.value?.$el as HTMLElement | null | undefined) ?? null,
    handler: () => searchEl.value?.focus()
  })
  const filterPlaceholder = computed(() => {
    const names = (props.table?.columns ?? []).map((column) => column.name)
    return names.length
      ? copy.value.filterBy(names.slice(0, 3).join(', '))
      : copy.value.filterRowsPlaceholder
  })
  const tableRows = computed(() => props.table?.rows ?? [])
  const filteredRows = computed(() => {
    const term = rowFilter.value.trim().toLowerCase()
    if (!term) return tableRows.value
    return tableRows.value.filter((row) =>
      Object.entries(row)
        .filter(([key]) => key !== '__k')
        .some(([, value]) =>
          String(value ?? '')
            .toLowerCase()
            .includes(term)
        )
    )
  })
  const noRows = computed(() => !props.loading && filteredRows.value.length === 0)
  const dataColumns = computed<TableColumn[]>(() => [
    ...(props.table?.columns ?? []).map((column) => ({
      accessorKey: column.name,
      id: column.name,
      header: column.name,
      sortable: true,
      minWidth: 160
    })),
    { id: '__actions', type: 'action', hideable: false, narrow: false }
  ])
  const isNull = (value: unknown) => value === null || value === undefined || value === ''
  const displayCell = (value: unknown) => (isNull(value) ? 'NULL' : String(value))
</script>

<template>
  <div class="flex min-h-0 flex-1 flex-col">
    <div
      class="flex flex-wrap items-center gap-(--spacing-xs) border-b border-(--border-default) p-(--spacing-xs)"
    >
      <div class="flex min-w-40 flex-1 md:max-w-(--container-lg)">
        <Input
          ref="searchEl"
          v-model="rowFilter"
          size="medium"
          :aria-keyshortcuts="shortcutsEnabled ? '/' : undefined"
          class="w-full"
          :placeholder="filterPlaceholder"
          :aria-label="copy.filterRowsAriaLabel"
        >
          <template #leading>
            <i
              class="az az-search"
              aria-hidden="true"
            />
          </template>
        </Input>
      </div>
      <div class="ms-auto flex items-center gap-(--spacing-xs)">
        <Button
          :label="copy.sort"
          variant="outline"
          size="medium"
          icon="az az-sort"
        />
        <Tooltip :content="copy.refresh">
          <IconButton
            icon="az az-refresh"
            variant="outline"
            size="medium"
            :aria-label="copy.refresh"
            @click="(event: MouseEvent) => emit('refresh', event)"
          />
        </Tooltip>
        <Button
          :label="copy.insert"
          variant="primary"
          size="medium"
          icon="az az-plus"
          :disabled="Boolean(insertRowDisabledReason)"
          :disabled-reason="insertRowDisabledReason"
          @click="(event: MouseEvent) => emit('insert-row', event, table)"
        />
      </div>
    </div>

    <div
      v-if="error"
      class="p-(--spacing-md)"
    >
      <Alert
        severity="danger"
        :label="error"
        :action-label="copy.retry"
        @action="(event: MouseEvent) => emit('retry', event)"
      />
    </div>
    <div
      v-else
      ref="gridEl"
      :data-empty="noRows || undefined"
      class="min-h-0 flex-1 overflow-auto data-[empty]:flex data-[empty]:flex-col"
    >
      <DataTable
        v-model:selected-keys="selectedKeys"
        :data="filteredRows"
        :columns="dataColumns"
        row-key="__k"
        selectable
        sortable
        density="compact"
        :loading="loading"
        :bordered="false"
        :aria-label="copy.rowsOf(table.name)"
      >
        <template
          v-for="column in table.columns"
          :key="column.id"
          #[`header-${column.name}`]
        >
          <span class="flex min-w-0 items-center gap-(--spacing-2xs)">
            <span class="truncate">{{ column.name }}</span>
            <span class="shrink-0 text-body-xs text-(--text-muted)">{{ column.type }}</span>
            <i
              v-if="column.primaryKey"
              class="az az-key shrink-0 text-(--primary)"
              role="img"
              :aria-label="copy.primaryKey"
            />
          </span>
        </template>
        <template
          v-for="column in table.columns"
          :key="column.id"
          #[`cell-${column.name}`]="{ value }"
        >
          <span
            dir="ltr"
            :data-null="isNull(value) || null"
            class="truncate text-body-code-sm text-(--text-default) data-null:italic data-null:text-(--text-muted)"
            >{{ displayCell(value) }}</span
          >
        </template>
        <template #cell-__actions="{ row }">
          <Tooltip :content="copy.deleteRow(String(row['id'] ?? row.__k))">
            <IconButton
              icon="az az-trash"
              variant="ghost"
              size="small"
              :aria-label="copy.deleteRow(String(row['id'] ?? row.__k))"
              @click="(event: MouseEvent) => emit('delete-row', event, row)"
            />
          </Tooltip>
        </template>
        <template #empty>
          <EmptyState
            key="empty-state-1"
            v-if="!tableRows.length"
            size="small"
            @dragover.prevent
            @drop.prevent="
              (event: DragEvent) => {
                if (!importCsvDisabledReason) emit('import-csv', event, table)
              }
            "
            icon="az az-table"
            :title="copy.emptyTableTitle"
            :description="copy.emptyTableDescription"
          >
            <template #actions>
              <div class="flex flex-wrap items-center justify-center gap-(--spacing-xs)">
                <Button
                  :label="copy.insertRow"
                  variant="secondary"
                  size="medium"
                  icon="az az-plus"
                  :disabled="Boolean(insertRowDisabledReason)"
                  :disabled-reason="insertRowDisabledReason"
                  @click="(event: MouseEvent) => emit('insert-row', event, table)"
                />
                <Button
                  :label="copy.importCsv"
                  variant="outline"
                  size="medium"
                  icon="az az-upload"
                  :disabled="Boolean(importCsvDisabledReason)"
                  :disabled-reason="importCsvDisabledReason"
                  @click="(event: MouseEvent) => emit('import-csv', event, table)"
                />
              </div>
            </template>
          </EmptyState>
          <ListState
            key="empty-state-2"
            v-else
            size="medium"
            :count="filteredRows.length"
            :filtered="rowFilter.trim() !== ''"
            :no-match="copy.noRowsMatch(rowFilter)"
            :no-match-description="copy.noRowsMatchDescription"
          >
            <template #no-match-actions>
              <Button
                :label="copy.clearFilter"
                variant="secondary"
                size="small"
                @click="rowFilter = ''"
              />
            </template>
          </ListState>
        </template>
        <template #pagination>
          <DataTablePagination
            :page-size="25"
            :page-size-options="[25, 50, 100]"
          />
        </template>
      </DataTable>
    </div>
    <SelectionBar
      v-if="selectedKeys.length && !error"
      :count="selectedKeys.length"
      :aria-label="copy.rowActionsAriaLabel"
      @clear="clearSelection"
    >
      <template #actions>
        <Button
          :label="copy.deleteSelectedRows(selectedKeys.length)"
          variant="outline"
          size="small"
          icon="az az-trash"
          @click="emit('delete-selected')"
        />
      </template>
    </SelectionBar>
  </div>
</template>
