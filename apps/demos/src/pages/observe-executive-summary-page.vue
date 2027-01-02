<script setup lang="ts">
  import { computed } from 'vue'

  import { sampleQuarters } from '../blocks/dashboard-executive-summary.sample'
  import DashboardExecutiveSummary from '../blocks/dashboard-executive-summary.vue'
  import { useShownPeriod } from '../lib/observe'
  import { summaryFor } from '../lib/observe-periods'

  const { period: quarter, shown, loading, refresh } = useShownPeriod('2026-q3')
  const data = computed(() => summaryFor(shown.value))
</script>

<template>
  <DashboardExecutiveSummary
    v-bind="data"
    v-model:quarter="quarter"
    :quarters="sampleQuarters"
    :loading="loading"
    @retry="refresh()"
  />
</template>
