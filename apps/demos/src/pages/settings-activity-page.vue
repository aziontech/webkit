<script setup lang="ts">
  import { ref } from 'vue'

  import { sampleEvents, sampleNow } from '../blocks/account-activity-history.sample'
  import AccountActivityHistory from '../blocks/account-activity-history.vue'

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
    :events="sampleEvents"
    :now="sampleNow"
    :loading="loading"
    @refresh="onRefresh"
  />
</template>
