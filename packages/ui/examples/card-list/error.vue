<script setup>
  import CardList from '@aziontech/ui/card-list'
  import { ref } from 'vue'

  const error = ref('The applications service did not answer. Check your connection and try again.')
  const loading = ref(false)

  const onRetry = () => {
    error.value = ''
    loading.value = true
  }
</script>

<template>
  <CardList
    :items="[]"
    :error="error"
    :loading="loading"
    @retry="onRetry"
  />
</template>
