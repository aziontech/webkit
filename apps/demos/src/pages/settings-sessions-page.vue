<script setup lang="ts">
  import { sampleEvents, sampleNow } from '../blocks/account-activity-history.sample'
  import AccountActivityHistory from '../blocks/account-activity-history.vue'
  import { useMockRequest } from '../lib/mock-request'

  const LABELS = {
    title: 'Sign-in history',
    description: 'Every sign-in to this account, with the person, the IP address and the time.'
  }

  const sessions = sampleEvents.filter((event) => event.category === 'Sign-in')
  const { loading, run } = useMockRequest(600)

  const onRefresh = () => run()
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
