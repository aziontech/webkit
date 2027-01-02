<script setup lang="ts">
  import DashboardExecutiveSummary from '../dashboard-executive-summary.vue'
  import { sampleQuarters } from '../sample'
</script>

<template>
  <DashboardExecutiveSummary
    loading
    :quarters="sampleQuarters"
  />
</template>
