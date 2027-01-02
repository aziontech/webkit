<script setup lang="ts">
  import DashboardScanResults from '../dashboard-scan-results.vue'
  import { sampleSources, sampleSubmissions, sampleSummary, sampleVerdictSplit } from '../sample'
</script>

<template>
  <DashboardScanResults
    default-search="kubernetes"
    :summary="sampleSummary"
    :verdict-split="sampleVerdictSplit"
    :sources="sampleSources"
    :submissions="sampleSubmissions"
  />
</template>
