<script setup lang="ts">
  import { onScopeDispose, ref } from 'vue'

  import ProtocolsPage from '../parts/protocols-page.vue'

  const loading = ref(false)
  let timer: ReturnType<typeof setTimeout> | undefined

  const onSubmit = () => {
    loading.value = true
    clearTimeout(timer)
    timer = setTimeout(() => {
      loading.value = false
    }, 1200)
  }

  onScopeDispose(() => clearTimeout(timer))
</script>

<template>
  <ProtocolsPage
    :loading="loading"
    @submit="onSubmit"
  />
</template>
