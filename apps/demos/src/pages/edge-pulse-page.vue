<script setup lang="ts">
  import RealUserPage from '../blocks/dashboard-health-score-real-user-page.vue'
</script>

<template>
  <RealUserPage
    :labels="{
      realUserTitle: 'Edge Pulse',
      realUserDescription:
        'Real-user timings Edge Pulse collects in the browsers that visit your applications, for the selected period.'
    }"
  />
</template>
