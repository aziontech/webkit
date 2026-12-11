<script setup lang="ts">
  import { ref } from 'vue'

  import DashboardBreakdown from '../blocks/dashboard-breakdown.vue'

  const period = ref('12m')
  const loading = ref(false)
  let retryTimer: ReturnType<typeof setTimeout> | undefined

  const retry = () => {
    if (loading.value) return
    loading.value = true
    clearTimeout(retryTimer)
    retryTimer = setTimeout(() => {
      loading.value = false
    }, 700)
  }
</script>

<template>
  <DashboardBreakdown
    v-model:period="period"
    :loading="loading"
    @retry="retry"
  />
</template>
