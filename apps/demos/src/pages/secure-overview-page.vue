<script setup lang="ts">
  import { ref } from 'vue'

  import DashboardSecurity from '../blocks/dashboard-security.vue'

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
  <DashboardSecurity
    :loading="loading"
    @retry="refresh"
  />
</template>
