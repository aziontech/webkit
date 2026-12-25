<script setup lang="ts">
  import { sampleTablesWithEvents } from '../sample'
  import ViewQueryEditor from '../view-query-editor.vue'
</script>

<template>
  <ViewQueryEditor
    :tables="sampleTablesWithEvents"
    table="tbl-events"
    default-row-filter="refund"
  />
</template>
