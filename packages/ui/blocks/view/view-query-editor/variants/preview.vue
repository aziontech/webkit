<script setup lang="ts">
  import { onScopeDispose, ref } from 'vue'

  import {
    sampleDatabaseName,
    sampleHistory,
    sampleSql,
    sampleTables,
    sampleTemplates
  } from '../sample'
  import ViewQueryEditor, {
    type QueryEditorHistoryEntry,
    type QueryEditorRow,
    type QueryEditorTable
  } from '../view-query-editor.vue'

  const tables = ref<QueryEditorTable[]>(sampleTables)
  const history = ref<QueryEditorHistoryEntry[]>(sampleHistory)
  const sql = ref(sampleSql)
  const deleting = ref(false)
  let timer: ReturnType<typeof setTimeout> | undefined

  const answer = (apply: () => void) => {
    deleting.value = true
    clearTimeout(timer)
    timer = setTimeout(() => {
      apply()
      deleting.value = false
    }, 700)
  }

  const onDeleteTable = (_event: Event, removed: QueryEditorTable) =>
    answer(() => {
      tables.value = tables.value.filter((table) => table.id !== removed.id)
    })

  const onDeleteRows = (
    _event: Event,
    removed: { table: QueryEditorTable; rows: QueryEditorRow[] }
  ) =>
    answer(() => {
      const keys = new Set(removed.rows.map((row) => row.__k))
      tables.value = tables.value.map((table) =>
        table.id === removed.table.id
          ? { ...table, rows: table.rows.filter((row) => !keys.has(row.__k)) }
          : table
      )
    })

  const onDeleteQuery = (_event: Event, removed: QueryEditorHistoryEntry) =>
    answer(() => {
      history.value = history.value.filter((entry) => entry.id !== removed.id)
    })

  onScopeDispose(() => clearTimeout(timer))

  const eventsHref = `/real-time-events?${new URLSearchParams({ database: sampleDatabaseName, period: '15m' })}`
</script>

<template>
  <ViewQueryEditor
    v-model:sql="sql"
    :name="sampleDatabaseName"
    :events-href="eventsHref"
    :tables="tables"
    :history="history"
    :templates="sampleTemplates"
    :deleting="deleting"
    @delete-table="onDeleteTable"
    @delete-rows="onDeleteRows"
    @delete-query="onDeleteQuery"
  />
</template>
