<script setup lang="ts">
  import { toast } from '@aziontech/ui/toast'
  import { downloadCsv, toCsv } from '@aziontech/ui/utils/csv'
  import { computed, ref } from 'vue'
  import { useRouter } from 'vue-router'

  import { sampleDatabaseName, sampleTemplates } from '../blocks/view-query-editor.sample'
  import type {
    QueryEditorHistoryEntry,
    QueryEditorResult,
    QueryEditorRow,
    QueryEditorTable
  } from '../blocks/view-query-editor.types'
  import ViewQueryEditor from '../blocks/view-query-editor.vue'
  import { useDemoState } from '../lib/demo-state'
  import { useMockRequest } from '../lib/mock-request'
  import { eventsOf } from '../lib/observe'
  import {
    addHistory,
    deleteRows,
    dropTable,
    sqlDraft,
    sqlHistory,
    sqlOpenTable,
    sqlTables
  } from '../lib/sql-database'
  import { runSql } from '../lib/sql-engine'

  const router = useRouter()
  const result = ref<QueryEditorResult | null>(null)
  const { loading: running, run: runQuery } = useMockRequest(700)
  const { state, clear } = useDemoState()
  const { loading: refreshing, run: refresh } = useMockRequest(600)
  const loading = computed(() => state.value === 'loading' || refreshing.value)
  const error = computed(() =>
    state.value === 'error' && !refreshing.value ? 'The server did not answer.' : ''
  )
  const listed = computed(() => (state.value === 'empty' ? [] : sqlTables.value))

  const onRun = (_event: Event, sql: string) =>
    runQuery(() => {
      addHistory(sql)
      result.value = runSql(sql)
    })

  const openSchema = (dialog: 'create' | 'column' | 'row', table?: QueryEditorTable) => {
    if (table) sqlOpenTable.value = table.id
    void router.push({
      path: '/console/sql-database/schema',
      query: { dialog, ...(table ? { table: table.name } : {}) }
    })
  }

  const onDeleteTable = (_event: Event, table: QueryEditorTable) => {
    dropTable(table.name)
    toast.success(`Table ${table.name} deleted.`, { closable: true })
  }

  const onDeleteQuery = (_event: Event, entry: QueryEditorHistoryEntry) => {
    sqlHistory.value = sqlHistory.value.filter((item) => item.id !== entry.id)
  }

  const onDeleteRows = (
    _event: Event,
    { table, rows }: { table: QueryEditorTable; rows: QueryEditorRow[] }
  ) => {
    deleteRows(table.name, new Set(rows.map((row) => row.__k)))
    toast.success(`${rows.length} ${rows.length === 1 ? 'row was' : 'rows were'} deleted.`, {
      closable: true
    })
  }

  const onDownloadResults = (_event: MouseEvent, downloaded: QueryEditorResult) => {
    if (downloaded.type !== 'rows') return
    const filename = `${sampleDatabaseName}-results.csv`
    downloadCsv(
      filename,
      toCsv({
        columns: downloaded.columns.map((column) => ({ id: column, header: column })),
        rows: downloaded.rows
      })
    )
    toast.success(`${filename} downloaded.`, { closable: true })
  }
</script>

<template>
  <ViewQueryEditor
    v-model:table="sqlOpenTable"
    v-model:sql="sqlDraft"
    :name="sampleDatabaseName"
    :events-href="eventsOf('database', sampleDatabaseName)"
    :tables="listed"
    :history="sqlHistory"
    :templates="sampleTemplates"
    :result="result"
    :running="running"
    :loading="loading"
    :error="error"
    @run="onRun"
    @refresh="refresh()"
    @retry="refresh(clear)"
    @refresh-tables="refresh()"
    @delete-table="onDeleteTable"
    @delete-query="onDeleteQuery"
    import-csv-disabled-reason="Importing into a table is coming soon. Create table reads a CSV file into a new one."
    @create-table="openSchema('create')"
    @insert-row="(_event, table) => openSchema('row', table)"
    @add-column="(_event, table) => openSchema('column', table)"
    @delete-rows="onDeleteRows"
    @download-results="onDownloadResults"
  />
</template>
