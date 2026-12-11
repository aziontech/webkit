<script setup lang="ts">
  import type { DateRangeValue } from '@aziontech/ui/date-range-picker'
  import { ref } from 'vue'

  import { sampleEvents, sampleNow } from '../blocks/account-activity-history.sample'
  import AccountActivityHistory from '../blocks/account-activity-history.vue'

  const range = ref<DateRangeValue>({
    type: 'relative',
    amount: 30,
    unit: 'day',
    key: 'last-30-days'
  })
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
  <AccountActivityHistory
    view="timeline"
    v-model:range="range"
    :events="sampleEvents"
    :now="sampleNow"
    :loading="loading"
    @refresh="refresh"
    @retry="refresh"
  />
</template>
