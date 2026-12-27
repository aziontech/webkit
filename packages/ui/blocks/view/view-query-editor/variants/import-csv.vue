<script setup lang="ts">
  import { toast } from '@aziontech/ui/toast'
  import { onBeforeUnmount, ref } from 'vue'

  import ImportCsvPage from '../parts/import-csv-page.vue'
  import { sampleCsvOnStart, sampleDatabaseName, sampleTablesWithSubscribers } from '../sample'
  import type { QueryEditorRow, QueryEditorTable } from '../view-query-editor.vue'

  const ROWS_TOAST = 'query-editor-rows'
  const tables = ref<QueryEditorTable[]>(
    sampleTablesWithSubscribers.map((table) => ({ ...table, rows: [...table.rows] }))
  )
  const importing = ref(false)
  let timer: ReturnType<typeof setTimeout> | undefined

  const setRows = (id: string, rows: QueryEditorRow[]) => {
    tables.value = tables.value.map((table) => (table.id === id ? { ...table, rows } : table))
  }

  const onImportRows = (table: QueryEditorTable, rows: QueryEditorRow[], skipped: number) => {
    const snapshot = table.rows
    importing.value = true
    clearTimeout(timer)
    timer = setTimeout(() => {
      setRows(table.id, [...table.rows, ...rows])
      importing.value = false
      const noun = (count: number) => (count === 1 ? 'row' : 'rows')
      toast.success(`${rows.length} ${noun(rows.length)} inserted into ${table.name}.`, {
        id: ROWS_TOAST,
        description: skipped
          ? `${skipped} ${noun(skipped)} with errors ${skipped === 1 ? 'was' : 'were'} skipped.`
          : undefined,
        actions: [{ label: 'Undo', onClick: () => setRows(table.id, snapshot) }]
      })
    }, 900)
  }

  const onDeleteRows = (
    _event: Event,
    payload: { table: QueryEditorTable; rows: QueryEditorRow[] }
  ) => {
    const keys = new Set(payload.rows.map((row) => row.__k))
    const table = tables.value.find((item) => item.id === payload.table.id)
    if (table)
      setRows(
        table.id,
        table.rows.filter((row) => !keys.has(row.__k))
      )
  }

  onBeforeUnmount(() => {
    clearTimeout(timer)
    toast.dismiss(ROWS_TOAST)
  })
</script>

<template>
  <ImportCsvPage
    default-open
    table="tbl-subscribers"
    :name="sampleDatabaseName"
    :default-csv="sampleCsvOnStart"
    :tables="tables"
    :importing="importing"
    @import-rows="onImportRows"
    @delete-rows="onDeleteRows"
    @delete-table="(_event, table) => (tables = tables.filter((item) => item.id !== table.id))"
  />
</template>
