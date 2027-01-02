<script setup lang="ts">
  import { sampleDatabaseName, sampleTables } from '../sample'
  import ViewQueryEditor from '../view-query-editor.vue'
</script>

<template>
  <ViewQueryEditor
    :name="sampleDatabaseName"
    :tables="sampleTables"
    loading
  />
</template>
