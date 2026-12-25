<script setup lang="ts">
  import { onScopeDispose, ref } from 'vue'

  import ResourceSettingsPage from '../parts/resource-settings-page.vue'

  const loading = ref(false)
  let timer: ReturnType<typeof setTimeout> | undefined

  const onSubmit = () => {
    loading.value = true
    clearTimeout(timer)
    timer = setTimeout(() => {
      loading.value = false
    }, 900)
  }

  onScopeDispose(() => clearTimeout(timer))
</script>

<template>
  <ResourceSettingsPage
    :loading="loading"
    @submit="onSubmit"
  />
</template>
