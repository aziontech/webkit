<script setup lang="ts">
  import DashboardSwitcher from '../dashboard-switcher.vue'
  import { sampleViews } from '../sample'
</script>

<template>
  <DashboardSwitcher
    :data="{ figures: {}, labels: [], series: [], breakdown: [] }"
    :views="sampleViews"
  />
</template>
