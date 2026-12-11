<script setup lang="ts">
  import { ref } from 'vue'

  import DashboardSwitcher from '../blocks/dashboard-switcher.vue'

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
  <DashboardSwitcher
    :loading="loading"
    @refresh="refresh"
    @retry="refresh"
  />
</template>
