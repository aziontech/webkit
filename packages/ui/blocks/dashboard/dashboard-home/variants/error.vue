<script setup lang="ts">
  import DashboardHome from '../dashboard-home.vue'
  import { sampleRecents, sampleUserName } from '../sample'
</script>

<template>
  <DashboardHome
    error="Check your connection and retry."
    :user-name="sampleUserName"
    :recents="sampleRecents"
  />
</template>
