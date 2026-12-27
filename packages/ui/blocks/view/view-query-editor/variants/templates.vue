<script setup lang="ts">
  import {
    sampleDatabaseName,
    sampleHistory,
    sampleSql,
    sampleTables,
    sampleTemplates
  } from '../sample'
  import ViewQueryEditor from '../view-query-editor.vue'
</script>

<template>
  <ViewQueryEditor
    tab="editor"
    :name="sampleDatabaseName"
    :sql="sampleSql"
    :tables="sampleTables"
    :history="sampleHistory"
    :templates="sampleTemplates"
    default-templates-open
  />
</template>
