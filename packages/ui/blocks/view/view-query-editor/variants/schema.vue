<script setup lang="ts">
  import { sampleDatabaseName, sampleHistory, sampleTables } from '../sample'
  import ViewQueryEditor from '../view-query-editor.vue'
</script>

<template>
  <ViewQueryEditor
    :name="sampleDatabaseName"
    :tables="sampleTables"
    :history="sampleHistory"
    default-table-view="definition"
  />
</template>
