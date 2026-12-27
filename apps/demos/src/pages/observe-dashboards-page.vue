<script setup lang="ts">
  import { computed, ref } from 'vue'

  import { sampleViewData, sampleViews } from '../blocks/dashboard-switcher.sample'
  import DashboardSwitcher, {
    type DashboardSwitcherPeriod,
    type DashboardSwitcherQuarter
  } from '../blocks/dashboard-switcher.vue'

  const view = ref('traffic')
  const period = ref<DashboardSwitcherPeriod>('24h')
  const quarter = ref<DashboardSwitcherQuarter>('q4')

  const loading = ref(false)
  let refreshTimer: ReturnType<typeof setTimeout> | undefined

  const data = computed(() =>
    loading.value ? undefined : sampleViewData(view.value, period.value, quarter.value)
  )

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
    v-model:view="view"
    v-model:period="period"
    v-model:quarter="quarter"
    :views="sampleViews"
    :data="data"
    :loading="loading"
    @refresh="refresh"
    @retry="refresh"
  />
</template>
