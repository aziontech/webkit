<script setup lang="ts">
  import { computed, ref } from 'vue'

  import RealUserPage from '../parts/real-user-page.vue'
  import { sampleRealUserTrends } from '../sample'

  const period = ref('24h')
  const trends = computed(() => sampleRealUserTrends(period.value))
</script>

<template>
  <RealUserPage
    v-model:period="period"
    :trends="trends"
  />
</template>
