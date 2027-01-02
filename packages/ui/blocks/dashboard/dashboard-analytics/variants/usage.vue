<script setup lang="ts">
  import UsagePage from '../parts/usage-page.vue'
  import {
    sampleUsageComparison,
    sampleUsageFigures,
    sampleUsageProjects,
    sampleUsageRange,
    sampleUsageRanking
  } from '../sample'
</script>

<template>
  <UsagePage
    :figures="sampleUsageFigures"
    :comparison="sampleUsageComparison"
    :ranking="sampleUsageRanking"
    :projects="sampleUsageProjects"
    :range="sampleUsageRange"
  />
</template>
