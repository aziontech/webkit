<script setup lang="ts">
  import type { DashboardGridLayoutItem } from '@aziontech/ui/dashboard-grid'
  import { ref } from 'vue'

  import DashboardConfigurable from '../blocks/dashboard-configurable.vue'

  const layout = ref<DashboardGridLayoutItem[]>()
  const editing = ref(false)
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
  <DashboardConfigurable
    v-model:layout="layout"
    v-model:editing="editing"
    :loading="loading"
    @retry="refresh"
  />
</template>
