<script setup lang="ts">
  import { onScopeDispose, ref } from 'vue'

  import DeployableSettingsPage from '../parts/deployable-settings-page.vue'

  const loading = ref(false)
  const deleting = ref(false)
  const timers = new Set<ReturnType<typeof setTimeout>>()

  const later = (run: () => void) => {
    const timer = setTimeout(() => {
      timers.delete(timer)
      run()
    }, 900)
    timers.add(timer)
  }

  const onSubmit = () => {
    loading.value = true
    later(() => (loading.value = false))
  }

  const onDelete = () => {
    deleting.value = true
    later(() => (deleting.value = false))
  }

  onScopeDispose(() => timers.forEach(clearTimeout))
</script>

<template>
  <DeployableSettingsPage
    :loading="loading"
    :deleting="deleting"
    @submit="onSubmit"
    @delete="onDelete"
  />
</template>
