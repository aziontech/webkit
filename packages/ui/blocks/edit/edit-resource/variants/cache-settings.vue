<script setup lang="ts">
  import { onScopeDispose, ref } from 'vue'

  import CacheSettingsPage from '../parts/cache-settings-page.vue'
  import { sampleCacheSetting } from '../sample'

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
  <CacheSettingsPage
    :record="sampleCacheSetting"
    :loading="loading"
    @submit="onSubmit"
  />
</template>
