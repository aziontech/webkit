<script setup lang="ts">
  import { computed } from 'vue'

  import DashboardHealthScore, {
    type HealthScorePeriod
  } from '../blocks/dashboard-health-score.vue'
  import { openIncidents, useShownPeriod } from '../lib/observe'
  import { experienceFor } from '../lib/observe-periods'

  const { period, shown, loading, refresh } = useShownPeriod<HealthScorePeriod>('24h')
  const data = computed(() => experienceFor(shown.value))
</script>

<template>
  <DashboardHealthScore
    v-bind="data"
    v-model:period="period"
    :incidents="openIncidents"
    :loading="loading"
    @retry="refresh()"
  />
</template>
