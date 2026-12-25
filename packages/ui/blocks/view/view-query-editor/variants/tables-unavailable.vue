<script setup lang="ts">
  import ViewQueryEditor from '../view-query-editor.vue'

  const reason =
    "The tables of this database can't be listed here. Run SQL in the editor to read and change its data."
</script>

<template>
  <ViewQueryEditor :tables-unavailable-reason="reason" />
</template>
