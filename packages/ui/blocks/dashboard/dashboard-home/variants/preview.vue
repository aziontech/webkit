<script setup lang="ts">
  import DashboardHome from '../dashboard-home.vue'
  import {
    sampleApplications,
    sampleDomains,
    sampleMetrics,
    sampleRecents,
    sampleUserName,
    sampleWorkloads
  } from '../sample'
</script>

<template>
  <DashboardHome
    :user-name="sampleUserName"
    :metrics="sampleMetrics"
    :workloads="sampleWorkloads"
    :applications="sampleApplications"
    :domains="sampleDomains"
    :recents="sampleRecents"
  />
</template>
