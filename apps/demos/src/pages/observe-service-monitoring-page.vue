<script setup lang="ts">
  import { ref } from 'vue'

  import DashboardServiceMonitoring from '../blocks/dashboard-service-monitoring.vue'

  const loading = ref(false)
  let refreshTimer: ReturnType<typeof setTimeout> | undefined

  const refresh = () => {
    if (loading.value) return
    loading.value = true
    clearTimeout(refreshTimer)
    refreshTimer = setTimeout(() => {
      loading.value = false
    }, 700)
  }
</script>

<template>
  <DashboardServiceMonitoring
    :loading="loading"
    @retry="refresh"
  />
</template>
