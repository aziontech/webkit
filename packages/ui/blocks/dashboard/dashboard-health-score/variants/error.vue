<script setup lang="ts">
  import { ref } from 'vue'

  import DashboardHealthScore, { type HealthScorePeriod } from '../dashboard-health-score.vue'

  const period = ref<HealthScorePeriod>('1h')
</script>

<template>
  <DashboardHealthScore
    v-model:period="period"
    error="Check your connection and retry."
  />
</template>
