<script setup lang="ts">
  import { sampleDatabaseName, sampleTables } from '../sample'
  import ViewQueryEditor from '../view-query-editor.vue'
</script>

<template>
  <ViewQueryEditor
    :name="sampleDatabaseName"
    :tables="sampleTables"
    error="Could not load the rows of customers. Check your connection and retry."
  />
</template>
