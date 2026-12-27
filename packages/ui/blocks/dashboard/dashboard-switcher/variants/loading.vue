<script setup lang="ts">
  import DashboardSwitcher from '../dashboard-switcher.vue'
  import { sampleViews } from '../sample'
</script>

<template>
  <DashboardSwitcher
    loading
    :views="sampleViews"
  />
</template>
