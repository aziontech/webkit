<script setup lang="ts">
  import {
    sampleDatabaseName,
    sampleHistoryAfterSelect,
    sampleSelectResult,
    sampleSelectSql,
    sampleTables,
    sampleTemplates
  } from '../sample'
  import ViewQueryEditor from '../view-query-editor.vue'
</script>

<template>
  <ViewQueryEditor
    tab="editor"
    :name="sampleDatabaseName"
    :tables="sampleTables"
    :templates="sampleTemplates"
    :sql="sampleSelectSql"
    :history="sampleHistoryAfterSelect"
    :result="sampleSelectResult"
  />
</template>
