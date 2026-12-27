<script setup lang="ts">
  import { ref } from 'vue'

  import {
    sampleDatabaseName,
    sampleHistory,
    sampleSql,
    sampleTables,
    sampleTemplates
  } from '../sample'
  import ViewQueryEditor, { type QueryEditorTable } from '../view-query-editor.vue'

  const tables = ref<QueryEditorTable[]>(sampleTables)
  const sql = ref(sampleSql)

  const onDeleteTable = (_event: Event, table: QueryEditorTable) => {
    tables.value = tables.value.filter((item) => item.id !== table.id)
  }
</script>

<template>
  <ViewQueryEditor
    v-model:sql="sql"
    :name="sampleDatabaseName"
    :tables="tables"
    :history="sampleHistory"
    :templates="sampleTemplates"
    @delete-table="onDeleteTable"
  />
</template>
