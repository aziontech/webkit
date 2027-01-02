<script setup lang="ts">
  import DashboardSwitcher from '../dashboard-switcher.vue'
  import { sampleViews } from '../sample'
</script>

<template>
  <DashboardSwitcher
    error="Check your connection and retry."
    :views="sampleViews"
  />
</template>
