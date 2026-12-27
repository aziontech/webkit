<script setup lang="ts">
  import DashboardHealthScore from '../dashboard-health-score.vue'
  import {
    sampleApplications,
    sampleHourly,
    sampleIncidents,
    sampleLocations,
    sampleOverall
  } from '../sample'
</script>

<template>
  <DashboardHealthScore
    :overall="sampleOverall"
    :applications="sampleApplications"
    :locations="sampleLocations"
    :hourly="sampleHourly"
    :incidents="sampleIncidents"
  />
</template>
