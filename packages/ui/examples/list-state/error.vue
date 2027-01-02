<script setup>
  import ListState from '@aziontech/ui/list-state'
  import { ref } from 'vue'

  const loading = ref(false)
  const error = ref('Could not reach the regions service.')

  const onRetry = () => {
    error.value = ''
    loading.value = true
    setTimeout(() => {
      loading.value = false
      error.value = 'Could not reach the regions service.'
    }, 800)
  }
</script>

<template>
  <ListState
    :loading="loading"
    :error="error"
    loading-label="Loading regions"
    @retry="onRetry"
  />
</template>
