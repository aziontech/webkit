<script setup lang="ts">
  import ViewTable from '../view-table.vue'
</script>

<template>
  <ViewTable :error="{ status: 403, title: 'Forbidden' }" />
</template>
