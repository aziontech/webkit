<script setup lang="ts">
  import DashboardHome from '../dashboard-home.vue'
  import { sampleRecents } from '../sample'
</script>

<template>
  <DashboardHome
    error="Check your connection and retry."
    :recents="sampleRecents"
  />
</template>
