<script setup lang="ts">
  import { ref } from 'vue'

  import ViewEventsExplorer from '../view-events-explorer.vue'

  const search = ref('kubernetes')
</script>

<template>
  <ViewEventsExplorer v-model:search="search" />
</template>
