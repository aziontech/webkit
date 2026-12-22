<script setup lang="ts">
  import Button from '@aziontech/ui/button'
  import CodeEditor, { type CodeEditorMarker } from '@aziontech/ui/code-editor'
  import ConfirmDialog from '@aziontech/ui/confirm-dialog'
  import PageTabs from '@aziontech/ui/page-tabs'
  import Tabs from '@aziontech/ui/tabs'
  import ToggleGroup from '@aziontech/ui/toggle-group'
  import { useEnterFrom } from '@aziontech/ui/use-enter-from'
  import { useShortcuts } from '@aziontech/ui/use-shortcuts'
  import { computed, ref, watch } from 'vue'

  import { QUERY_EDITOR_COPY, type QueryEditorCopy } from './view-query-editor.query-editor-copy'
  import { sampleDatabaseName, sampleHistory, sampleSql, sampleTables } from './view-query-editor.sample'
  import type {
    QueryEditorHistoryEntry,
    QueryEditorResult,
    QueryEditorRow,
    QueryEditorTab,
    QueryEditorTable,
    QueryEditorTableView,
    QueryEditorTemplate
  } from './view-query-editor.types'
  import { useQueryEditorDeletes } from './view-query-editor.use-query-editor-deletes'
  import { useQueryEditorHistory } from './view-query-editor.use-query-editor-history'
  import { useQueryEditorTables } from './view-query-editor.use-query-editor-tables'
  import { useSidePanel } from './view-query-editor.use-side-panel'
  import EditorToolbar from './view-query-editor-editor-toolbar.vue'
  import HistorySidebar from './view-query-editor-history-sidebar.vue'
  import NoTablesState from './view-query-editor-no-tables-state.vue'
  import QueryResults from './view-query-editor-query-results.vue'
  import TableDataView from './view-query-editor-table-data-view.vue'
  import TableDefinition from './view-query-editor-table-definition.vue'
  import TablesSidebar from './view-query-editor-tables-sidebar.vue'
  import TemplatesDrawer from './view-query-editor-templates-drawer.vue'

  export type {
    QueryEditorColumn,
    QueryEditorHistoryEntry,
    QueryEditorResult,
    QueryEditorResultRow,
    QueryEditorRow,
    QueryEditorTab,
    QueryEditorTable,
    QueryEditorTableView,
    QueryEditorTemplate
  } from './view-query-editor.types'

  /** The page's copy; any key replaces the English default. */
  export type QueryEditorLabels = Partial<QueryEditorCopy>

  export interface QueryEditorProps {
    /** The database name, the page's visually hidden h1 above the tabs. */
    name?: string
    /** The database tables with their rows. Left out, the sample renders; pass an empty list for a database with none. */
    tables?: QueryEditorTable[]
    /** Past queries, newest first. Left out, the sample renders. */
    history?: QueryEditorHistoryEntry[]
    /** What the last query returned; left out, Results is ready to execute. */
    result?: QueryEditorResult | null
    /** The tables and the selected table's rows are loading: skeleton lines hold the side panel, and the pane while no table is known; the rows table shows its loading state. */
    loading?: boolean
    /** A query is in flight: Run query spins, the editor locks and Results shows skeleton lines. */
    running?: boolean
    /** Why the tables or the selected table's rows could not load; a danger alert with Try again replaces the pane or the rows. */
    error?: string
    /** Why the tables cannot be listed (no schema catalog answer); set, the Tables tab says they are not available, never that none exist. */
    tablesUnavailableReason?: string
    /** The view of the selected table the pane opens on. */
    defaultTableView?: QueryEditorTableView
    /** Rows selected when the page opens, by row key. */
    defaultSelectedKeys?: string[]
    /** The SQL quick templates the drawer offers. Left out, the sample renders. */
    templates?: QueryEditorTemplate[]
    /** The SQL quick templates drawer starts open. */
    defaultTemplatesOpen?: boolean
    /** The table search the side panel opens with. */
    defaultSearch?: string
    /** The row filter the Data view opens with. */
    defaultRowFilter?: string
    /** Why creating a table is unavailable; set, Create table stays focusable, disabled, with this text as its reason. */
    createTableDisabledReason?: string
    /** Why inserting a row is unavailable; set, Insert stays focusable, disabled, with this text as its reason. */
    insertRowDisabledReason?: string
    /** Why importing a CSV file is unavailable; set, Import stays focusable, disabled, with this text as its reason, and a dropped file is ignored. */
    importCsvDisabledReason?: string
    /** Why adding a column is unavailable; set, Add column stays focusable, disabled, with this text as its reason. */
    addColumnDisabledReason?: string
    /** Copy that replaces the English defaults, key by key. */
    labels?: QueryEditorLabels
  }

  const props = withDefaults(defineProps<QueryEditorProps>(), {
    name: sampleDatabaseName,
    tables: undefined,
    history: undefined,
    result: undefined,
    loading: false,
    running: false,
    error: '',
    tablesUnavailableReason: '',
    defaultTableView: 'data',
    defaultSelectedKeys: () => [],
    templates: undefined,
    defaultTemplatesOpen: false,
    defaultSearch: '',
    defaultRowFilter: '',
    createTableDisabledReason: '',
    insertRowDisabledReason: '',
    importCsvDisabledReason: '',
    addColumnDisabledReason: '',
    labels: () => ({})
  })

  const emit = defineEmits<{
    run: [event: Event, sql: string]
    'refresh-tables': [event: MouseEvent]
    'create-table': [event: MouseEvent]
    'delete-table': [event: Event, table: QueryEditorTable]
    refresh: [event: MouseEvent]
    retry: [event: MouseEvent]
    'insert-row': [event: MouseEvent, table: QueryEditorTable]
    'import-csv': [event: Event, table: QueryEditorTable]
    'add-column': [event: MouseEvent, table: QueryEditorTable]
    'delete-rows': [event: Event, payload: { table: QueryEditorTable; rows: QueryEditorRow[] }]
    'delete-query': [event: Event, entry: QueryEditorHistoryEntry]
    'download-results': [event: MouseEvent, result: QueryEditorResult]
  }>()

  const activeTab = defineModel<QueryEditorTab>('tab', { default: 'tables' })
  const selectedTableId = defineModel<string | null>('table', { default: null })
  const editorSql = defineModel<string>('sql', { default: sampleSql })

  const copy = computed<QueryEditorCopy>(() => ({ ...QUERY_EDITOR_COPY, ...props.labels }))

  const tabs = computed(() => [
    { value: 'tables', label: copy.value.tabTables },
    { value: 'editor', label: copy.value.tabEditor }
  ])
  const { enterFrom } = useEnterFrom(
    tabs.value.map((tab) => tab.value),
    activeTab
  )

  const tablesUnavailable = computed(() => props.tablesUnavailableReason !== '')
  const tableList = ref<QueryEditorTable[]>([])
  const selectedTable = useQueryEditorTables(
    () =>
      tablesUnavailable.value
        ? []
        : (props.tables ?? (props.loading || props.error ? [] : sampleTables)),
    tableList,
    selectedTableId
  )
  const leftWidth = ref(288)
  const leftOpen = ref(true)
  const { closeOverlay } = useSidePanel(leftOpen)
  const selectTable = (id: string) => {
    selectedTableId.value = id
    closeOverlay()
  }

  const tableView = ref<QueryEditorTableView>(props.defaultTableView)
  const tableViewOptions = computed(() => [
    { label: copy.value.viewData, value: 'data' },
    { label: copy.value.viewDefinition, value: 'definition' }
  ])

  const selectedKeys = ref<string[]>([...props.defaultSelectedKeys])
  watch(selectedTableId, () => {
    selectedKeys.value = []
  })
  const editorMarkers = computed<CodeEditorMarker[]>(() =>
    results.value?.type === 'error' && results.value.line
      ? [{ line: results.value.line, severity: 'danger', message: results.value.text }]
      : []
  )
  const {
    tablePendingDelete,
    tableDeleteOpen,
    rowsDeleteOpen,
    rowsDeleteCount,
    onTableAction,
    confirmTableDelete,
    deleteRow,
    deleteSelected,
    confirmRowsDelete
  } = useQueryEditorDeletes(tableList, selectedTable, selectedKeys, {
    table: (event, table) => emit('delete-table', event, table),
    rows: (event, table, rows) => emit('delete-rows', event, { table, rows })
  })

  const { historyList, removeHistory } = useQueryEditorHistory(
    () => props.history ?? (props.loading || props.error ? [] : sampleHistory)
  )
  const running = computed(() => props.running)
  const templatesOpen = ref(props.defaultTemplatesOpen)
  const results = computed<QueryEditorResult | null>(() =>
    props.running ? null : (props.result ?? null)
  )
  const chooseTemplate = (_event: MouseEvent, template: QueryEditorTemplate) => {
    editorSql.value = template.sql
  }
  const loadFromHistory = (item: QueryEditorHistoryEntry) => {
    editorSql.value = item.sql
    activeTab.value = 'editor'
    closeOverlay()
  }
  const resultStatus = computed(() => {
    if (running.value) return copy.value.runningQuery
    if (!results.value) return ''
    if (results.value.type !== 'rows') return results.value.text
    return copy.value.rowsReturned(results.value.rows.length)
  })

  const runQuery = (event: Event) => {
    const sql = editorSql.value.trim()
    if (!sql || running.value) return
    emit('run', event, sql)
  }
  useShortcuts({
    keys: 'meta+enter',
    label: copy.value.runQuery,
    group: copy.value.shortcutPageGroup,
    when: () => !running.value,
    handler: (event) => runQuery(event)
  })
  const onHistoryAction = (event: Event, value: unknown, item: QueryEditorHistoryEntry) => {
    if (value === 'run') {
      loadFromHistory(item)
      runQuery(event)
      return
    }
    removeHistory(item.id)
    emit('delete-query', event, item)
  }
  const downloadResults = (event: MouseEvent) => {
    if (results.value) emit('download-results', event, results.value)
  }
</script>

<template>
  <div
    data-block="view/view-query-editor"
    data-layout-fill
    class="flex h-dvh min-h-0 flex-col"
  >
    <h1 class="sr-only">{{ name }}</h1>
    <PageTabs v-model="activeTab">
      <Tabs.Trigger
        v-for="tab in tabs"
        :key="tab.value"
        :value="tab.value"
        :label="tab.label"
      />
    </PageTabs>

    <Transition
      mode="out-in"
      enter-active-class="
        data-[enter-from=end]:animate-content-enter-from-end
        data-[enter-from=start]:animate-content-enter-from-start
        not-data-[enter-from]:animate-content-enter motion-reduce:animate-none
      "
    >
      <section
        v-if="activeTab === 'tables'"
        :data-enter-from="enterFrom ?? undefined"
        key="tables"
        class="relative flex min-h-0 flex-1 overflow-hidden"
      >
        <TablesSidebar
          v-model:width="leftWidth"
          v-model:open="leftOpen"
          :tables="tableList"
          :selected="selectedTable"
          :loading="loading"
          :unavailable="tablesUnavailable"
          :failed="Boolean(error) && !tableList.length"
          :default-search="defaultSearch"
          :create-table-disabled-reason="createTableDisabledReason"
          :labels="labels"
          @select="selectTable"
          @table-action="onTableAction"
          @refresh-tables="(event: MouseEvent) => emit('refresh-tables', event)"
          @create-table="(event: MouseEvent) => emit('create-table', event)"
        />

        <div class="flex min-w-0 flex-1 flex-col overflow-hidden">
          <NoTablesState
            v-if="!selectedTable"
            :loading="loading"
            :error="error"
            :unavailable-reason="tablesUnavailableReason"
            :create-table-disabled-reason="createTableDisabledReason"
            :labels="labels"
            @create-table="(event: MouseEvent) => emit('create-table', event)"
            @open-editor="activeTab = 'editor'"
            @refresh-tables="(event: MouseEvent) => emit('refresh-tables', event)"
            @retry="(event: MouseEvent) => emit('retry', event)"
          />

          <div
            v-else
            class="flex min-h-0 flex-1 flex-col"
          >
            <div
              class="flex flex-wrap items-center justify-between gap-(--spacing-sm) border-b border-(--border-default) px-(--spacing-sm) py-(--spacing-xs)"
            >
              <div class="flex min-w-0 grow basis-40 items-center gap-(--spacing-xs)">
                <div
                  v-if="!leftOpen"
                  class="flex shrink-0 md:hidden"
                >
                  <Button
                    :label="copy.showTables"
                    icon="az az-table"
                    variant="outline"
                    size="small"
                    @click="leftOpen = true"
                  />
                </div>
                <i
                  class="az az-table shrink-0 text-(--text-muted) max-md:hidden"
                  aria-hidden="true"
                />
                <span class="truncate text-heading-2xs text-(--text-default)">{{
                  selectedTable.name
                }}</span>
              </div>
              <div class="flex shrink-0 [&>[data-slot=toggle-group]]:flex-nowrap">
                <ToggleGroup
                  v-model="tableView"
                  :options="tableViewOptions"
                  :aria-label="copy.tableViewAriaLabel"
                />
              </div>
            </div>

            <TableDataView
              v-if="tableView === 'data'"
              v-model:selected-keys="selectedKeys"
              :table="selectedTable"
              :loading="loading"
              :error="error"
              :default-filter="defaultRowFilter"
              :insert-row-disabled-reason="insertRowDisabledReason"
              :import-csv-disabled-reason="importCsvDisabledReason"
              :labels="labels"
              @refresh="(event: MouseEvent) => emit('refresh', event)"
              @retry="(event: MouseEvent) => emit('retry', event)"
              @insert-row="
                (event: MouseEvent, table: QueryEditorTable) => emit('insert-row', event, table)
              "
              @import-csv="
                (event: Event, table: QueryEditorTable) => emit('import-csv', event, table)
              "
              @delete-row="deleteRow"
              @delete-selected="deleteSelected"
            />

            <TableDefinition
              v-else
              :table="selectedTable"
              :add-column-disabled-reason="addColumnDisabledReason"
              :labels="labels"
              @add-column="
                (event: MouseEvent, table: QueryEditorTable) => emit('add-column', event, table)
              "
            />
          </div>
        </div>
      </section>

      <section
        v-else
        :data-enter-from="enterFrom ?? undefined"
        key="history"
        class="relative flex min-h-0 flex-1 overflow-hidden"
      >
        <HistorySidebar
          v-model:width="leftWidth"
          v-model:open="leftOpen"
          :history="historyList"
          :labels="labels"
          @load="loadFromHistory"
          @history-action="onHistoryAction"
        />

        <div class="flex min-w-0 flex-1 flex-col overflow-auto">
          <EditorToolbar
            v-model:sql="editorSql"
            :running="running"
            :history-open="leftOpen"
            :labels="labels"
            @run="runQuery"
            @templates="templatesOpen = true"
            @show-history="leftOpen = true"
          />

          <CodeEditor
            v-model="editorSql"
            language="sql"
            path="query.sql"
            height="14rem"
            :bordered="false"
            :readonly="running"
            :markers="editorMarkers"
            :aria-label="copy.sqlEditorAriaLabel"
          />

          <QueryResults
            :results="results"
            :running="running"
            :result-status="resultStatus"
            :labels="labels"
            @run="runQuery"
            @download="downloadResults"
          />
        </div>
      </section>
    </Transition>

    <TemplatesDrawer
      v-model:open="templatesOpen"
      :templates="templates"
      :labels="labels"
      @choose="chooseTemplate"
    />

    <ConfirmDialog
      v-model:open="rowsDeleteOpen"
      :title="copy.deleteRowsTitle(rowsDeleteCount)"
      :description="copy.deleteRowsDescription(rowsDeleteCount, selectedTable?.name)"
      :confirm-label="copy.deleteRowsConfirm(rowsDeleteCount)"
      @confirm="confirmRowsDelete"
    />

    <ConfirmDialog
      v-model:open="tableDeleteOpen"
      :title="copy.deleteTable"
      :description="copy.deleteTableDescription(tablePendingDelete)"
      :confirm-label="copy.deleteTable"
      :confirmation-phrase="tablePendingDelete?.name ?? ''"
      @confirm="confirmTableDelete"
    />
  </div>
</template>
