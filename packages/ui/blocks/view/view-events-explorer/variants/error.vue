<script setup lang="ts">
  import { sampleCategories, sampleFields, sampleNow } from '../sample'
  import ViewEventsExplorer from '../view-events-explorer.vue'
</script>

<template>
  <ViewEventsExplorer
    :events="[]"
    :fields="sampleFields"
    :categories="sampleCategories"
    :now="sampleNow"
    error="Couldn't load events. Check your connection and retry."
  />
</template>
