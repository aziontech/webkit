<script setup lang="ts">
  import { toast } from '@aziontech/ui/toast'
  import { ref } from 'vue'
  import { useRouter } from 'vue-router'

  import {
    sampleHistory,
    sampleSelectResult,
    sampleTables
  } from '../blocks/view-query-editor.sample'
  import type {
    QueryEditorHistoryEntry,
    QueryEditorResult,
    QueryEditorRow,
    QueryEditorTab,
    QueryEditorTable
  } from '../blocks/view-query-editor.types'
  import ViewQueryEditor from '../blocks/view-query-editor.vue'

  const router = useRouter()

  const tables = ref<QueryEditorTable[]>(
    sampleTables.map((table) => ({ ...table, rows: [...table.rows] }))
  )
  const history = ref<QueryEditorHistoryEntry[]>([...sampleHistory])
  const result = ref<QueryEditorResult | null>(null)
  const tab = ref<QueryEditorTab>('tables')
  const tableId = ref<string | null>(null)
  const loading = ref(false)
  const running = ref(false)
  let refreshTimer: ReturnType<typeof setTimeout> | undefined

  const refresh = () => {
    if (loading.value) return
    loading.value = true
    clearTimeout(refreshTimer)
    refreshTimer = setTimeout(() => {
      loading.value = false
    }, 700)
  }

  const onRun = (_event: Event, sql: string) => {
    if (running.value) return
    running.value = true
    setTimeout(() => {
      history.value = [{ id: `q-${Date.now()}`, sql }, ...history.value]
      result.value = /^\s*select\b/i.test(sql)
        ? sampleSelectResult
        : { type: 'message', text: 'Query executed.' }
      running.value = false
    }, 800)
  }

  const schemaPath = (dialog: string, table?: QueryEditorTable) =>
    table
      ? `/app/sql-database/schema?dialog=${dialog}&table=${encodeURIComponent(table.name)}`
      : `/app/sql-database/schema?dialog=${dialog}`

  const onDeleteTable = (_event: Event, table: QueryEditorTable) => {
    tables.value = tables.value.filter((item) => item.id !== table.id)
    toast.success(`Table ${table.name} deleted.`, { closable: true })
  }

  const onDeleteRows = (
    _event: Event,
    { table, rows }: { table: QueryEditorTable; rows: QueryEditorRow[] }
  ) => {
    const keys = new Set(rows.map((row) => row.__k))
    tables.value = tables.value.map((item) =>
      item.id === table.id ? { ...item, rows: item.rows.filter((row) => !keys.has(row.__k)) } : item
    )
    toast.success(
      `${rows.length} ${rows.length === 1 ? 'row' : 'rows'} deleted from ${table.name}.`,
      {
        closable: true
      }
    )
  }

  const onDeleteQuery = (_event: Event, entry: QueryEditorHistoryEntry) => {
    history.value = history.value.filter((item) => item.id !== entry.id)
  }
</script>

<template>
  <ViewQueryEditor
    v-model:tab="tab"
    v-model:table="tableId"
    :tables="tables"
    :history="history"
    :result="result"
    :loading="loading"
    :running="running"
    @run="onRun"
    @refresh-tables="refresh"
    @refresh="refresh"
    @retry="refresh"
    @create-table="router.push(schemaPath('create'))"
    @delete-table="onDeleteTable"
    @insert-row="(_event, table) => router.push(schemaPath('row', table))"
    @import-csv="toast.info('Importing a CSV file is not part of this mock.')"
    @add-column="(_event, table) => router.push(schemaPath('column', table))"
    @delete-rows="onDeleteRows"
    @delete-query="onDeleteQuery"
    @download-results="toast.info('Downloading results is not part of this mock.')"
  />
</template>
