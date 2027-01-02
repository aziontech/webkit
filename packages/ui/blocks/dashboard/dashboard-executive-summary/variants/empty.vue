<script setup lang="ts">
  import { ref } from 'vue'

  import DashboardExecutiveSummary from '../dashboard-executive-summary.vue'
  import { sampleQuarters } from '../sample'

  const quarter = ref('2025-q3')
</script>

<template>
  <DashboardExecutiveSummary
    v-model:quarter="quarter"
    :quarters="sampleQuarters"
    :kpis="{}"
    :goals="[]"
    :periods="[]"
    :trends="{}"
    :notes="[]"
  />
</template>
