<script setup lang="ts">
  import DashboardHome from '../dashboard-home.vue'
  import { sampleRecents, sampleUserName } from '../sample'
</script>

<template>
  <DashboardHome
    loading
    :user-name="sampleUserName"
    :recents="sampleRecents"
  />
</template>
