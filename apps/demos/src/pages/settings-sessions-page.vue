<script setup lang="ts">
  import { ref } from 'vue'

  import { sampleEvents, sampleNow } from '../blocks/account-activity-history.sample'
  import AccountActivityHistory from '../blocks/account-activity-history.vue'

  const LABELS = {
    title: 'Sessions',
    description: 'Every sign-in to this account, with the person, the IP address and the time.'
  }

  const sessions = sampleEvents.filter((event) => event.category === 'Sign-in')
  const loading = ref(false)

  const onRefresh = () => {
    loading.value = true
    setTimeout(() => {
      loading.value = false
    }, 600)
  }
</script>

<template>
  <AccountActivityHistory
    :events="sessions"
    :now="sampleNow"
    :loading="loading"
    :labels="LABELS"
    @refresh="onRefresh"
  />
</template>
