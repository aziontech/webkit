<script setup lang="ts">
  import DashboardExecutiveSummary from '../dashboard-executive-summary.vue'
  import {
    sampleGoals,
    sampleKpis,
    sampleLabels,
    sampleNotes,
    sampleQuarters,
    sampleTrends
  } from '../sample'
</script>

<template>
  <DashboardExecutiveSummary
    :quarters="sampleQuarters"
    :kpis="sampleKpis"
    :goals="sampleGoals"
    :periods="sampleLabels"
    :trends="sampleTrends"
    :notes="sampleNotes"
  />
</template>
