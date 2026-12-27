<script setup lang="ts">
  import { computed, ref } from 'vue'

  import DashboardSwitcher, {
    type DashboardSwitcherPeriod,
    type DashboardSwitcherQuarter
  } from '../dashboard-switcher.vue'
  import { sampleViewData, sampleViews } from '../sample'

  const view = ref('traffic')
  const period = ref<DashboardSwitcherPeriod>('24h')
  const quarter = ref<DashboardSwitcherQuarter>('q4')

  const data = computed(() => sampleViewData(view.value, period.value, quarter.value))
</script>

<template>
  <DashboardSwitcher
    v-model:view="view"
    v-model:period="period"
    v-model:quarter="quarter"
    :views="sampleViews"
    :data="data"
  />
</template>
