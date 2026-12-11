<script setup lang="ts">
  import { ref } from 'vue'

  import DashboardExecutiveSummary from '../dashboard-executive-summary.vue'

  const quarter = ref('2025-q3')
</script>

<template>
  <DashboardExecutiveSummary
    v-model:quarter="quarter"
    :kpis="{}"
    :goals="[]"
    :periods="[]"
    :trends="{}"
    :notes="[]"
  />
</template>
