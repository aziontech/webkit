<script setup lang="ts">
  import DashboardSecurity from '../dashboard-security.vue'
  import {
    sampleAttention,
    sampleCardChanges,
    sampleCategories,
    sampleCountries,
    sampleMatchedRequests,
    samplePeriodRange,
    sampleSourceIps,
    sampleSummary
  } from '../sample'
</script>

<template>
  <DashboardSecurity
    default-search="kubernetes"
    :summary="sampleSummary"
    :matched-requests="sampleMatchedRequests"
    :categories="sampleCategories"
    :countries="sampleCountries"
    :source-ips="sampleSourceIps"
    :attention="sampleAttention"
    :changes="sampleCardChanges"
    :range="samplePeriodRange"
  />
</template>
