<script setup lang="ts">
  import { computed, ref } from 'vue'

  import { sampleRealUserTrends } from './dashboard-health-score.sample'
  import RealUserPage from './dashboard-health-score-real-user-page.vue'

  const period = ref('24h')
  const trends = computed(() => sampleRealUserTrends(period.value))
</script>

<template>
  <RealUserPage
    v-model:period="period"
    :trends="trends"
  />
</template>
