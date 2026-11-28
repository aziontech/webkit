<script setup lang="ts">
  import ContributionGraph from '@aziontech/ui/contribution-graph'
  import { ref } from 'vue'

  const failed = ref(true)
  const items = Array.from({ length: 60 }, (_, index) => ({
    date: new Date(Date.UTC(2026, 8, 1 + index)).toISOString().slice(0, 10),
    count: (index * 7) % 5
  }))
</script>

<template>
  <ContributionGraph
    :items="failed ? [] : items"
    :error="failed ? 'Platform contributions could not be loaded.' : ''"
    aria-label="Platform contributions"
    @retry="failed = false"
  />
</template>
