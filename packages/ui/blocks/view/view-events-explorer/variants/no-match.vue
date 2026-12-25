<script setup lang="ts">
  import { ref } from 'vue'

  import { sampleCategories, sampleEvents, sampleFields, sampleNow } from '../sample'
  import ViewEventsExplorer from '../view-events-explorer.vue'

  const search = ref('kubernetes')
</script>

<template>
  <ViewEventsExplorer
    v-model:search="search"
    :events="sampleEvents"
    :fields="sampleFields"
    :categories="sampleCategories"
    :now="sampleNow"
  />
</template>
