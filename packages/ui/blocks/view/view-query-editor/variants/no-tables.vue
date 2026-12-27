<script setup lang="ts">
  import { sampleDatabaseName } from '../sample'
  import ViewQueryEditor from '../view-query-editor.vue'
</script>

<template>
  <ViewQueryEditor
    :name="sampleDatabaseName"
    :tables="[]"
  />
</template>
