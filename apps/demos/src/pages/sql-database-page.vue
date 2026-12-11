<script setup lang="ts">
  import { toast } from '@aziontech/ui/toast'
  import { downloadCsv, toCsv } from '@aziontech/ui/utils/csv'
  import { ref } from 'vue'

  import {
    sampleDatabaseName,
    sampleHistory,
    sampleSelectResult,
    sampleTablesWithEvents
  } from '../blocks/view-query-editor.sample'
  import type {
    QueryEditorHistoryEntry,
    QueryEditorResult,
    QueryEditorRow,
    QueryEditorTable
  } from '../blocks/view-query-editor.types'
  import ViewQueryEditor from '../blocks/view-query-editor.vue'

  const tables = ref<QueryEditorTable[]>([...sampleTablesWithEvents])
  const history = ref<QueryEditorHistoryEntry[]>([...sampleHistory])
  const result = ref<QueryEditorResult | null>(null)
  const running = ref(false)
  const loading = ref(false)
  let runCount = 0

  const onRun = (_event: Event, sql: string) => {
    if (running.value) return
    running.value = true
    setTimeout(() => {
      runCount += 1
      history.value = [{ id: `run-${runCount}`, sql }, ...history.value]
      result.value = /^\s*select\b/i.test(sql)
        ? sampleSelectResult
        : { type: 'message', text: 'The statement ran successfully.' }
      running.value = false
    }, 700)
  }

  const refresh = () => {
    if (loading.value) return
    loading.value = true
    setTimeout(() => {
      loading.value = false
    }, 600)
  }

  const onDeleteTable = (_event: Event, table: QueryEditorTable) => {
    tables.value = tables.value.filter((item) => item.id !== table.id)
    toast.success(`The table ${table.name} was deleted.`, { closable: true })
  }

  const onDeleteQuery = (_event: Event, entry: QueryEditorHistoryEntry) => {
    history.value = history.value.filter((item) => item.id !== entry.id)
  }

  const onDeleteRows = (
    _event: Event,
    { table, rows }: { table: QueryEditorTable; rows: QueryEditorRow[] }
  ) => {
    const keys = new Set(rows.map((row) => row.__k))
    tables.value = tables.value.map((item) =>
      item.id === table.id ? { ...item, rows: item.rows.filter((row) => !keys.has(row.__k)) } : item
    )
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
    toast.success(`${filename} was downloaded.`, { closable: true })
  }
</script>

<template>
  <ViewQueryEditor
    :name="sampleDatabaseName"
    :tables="tables"
    :history="history"
    :result="result"
    :running="running"
    :loading="loading"
    @run="onRun"
    @refresh="refresh"
    @retry="refresh"
    @refresh-tables="refresh"
    @delete-table="onDeleteTable"
    @delete-query="onDeleteQuery"
    create-table-disabled-reason="Creating tables here is coming soon. Run CREATE TABLE in the editor."
    insert-row-disabled-reason="Inserting rows here is coming soon. Run INSERT in the editor."
    import-csv-disabled-reason="Importing CSV files is coming soon."
    add-column-disabled-reason="Adding columns here is coming soon. Run ALTER TABLE in the editor."
    @delete-rows="onDeleteRows"
    @download-results="onDownloadResults"
  />
</template>
