<script setup lang="ts">
  import { computed, ref } from 'vue'

  import { sampleRealUserTrends } from '../blocks/dashboard-health-score.sample'
  import RealUserPage from '../blocks/dashboard-health-score-real-user-page.vue'

  const period = ref('24h')
  const trends = computed(() => sampleRealUserTrends(period.value))
</script>

<template>
  <RealUserPage
    v-model:period="period"
    :trends="trends"
    :labels="{
      realUserTitle: 'Edge Pulse',
      realUserDescription:
        'Real-user timings Edge Pulse collects in the browsers that visit your applications, for the selected period.'
    }"
  />
</template>
