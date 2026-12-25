<script setup lang="ts">
  import DashboardHome from '../dashboard-home.vue'
  import { sampleRecents } from '../sample'
</script>

<template>
  <DashboardHome
    loading
    :recents="sampleRecents"
  />
</template>
