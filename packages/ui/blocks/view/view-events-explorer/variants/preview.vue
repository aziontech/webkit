<script setup lang="ts">
  import { sampleCategories, sampleEvents, sampleFields, sampleNow } from '../sample'
  import ViewEventsExplorer from '../view-events-explorer.vue'
</script>

<template>
  <ViewEventsExplorer
    :events="sampleEvents"
    :fields="sampleFields"
    :categories="sampleCategories"
    :now="sampleNow"
  />
</template>
