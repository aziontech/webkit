<script setup lang="ts">
  import { sampleDatabaseName, sampleHistory } from '../sample'
  import ViewQueryEditor from '../view-query-editor.vue'

  const reason =
    "The tables of this database can't be listed here. Run SQL in the editor to read and change its data."
</script>

<template>
  <ViewQueryEditor
    :name="sampleDatabaseName"
    :history="sampleHistory"
    :tables-unavailable-reason="reason"
  />
</template>
