<script setup lang="ts">
  import { sampleResources } from '../sample'
  import ViewTable from '../view-table.vue'
</script>

<template>
  <ViewTable
    :resources="sampleResources"
    default-text="kubernetes"
  />
</template>
