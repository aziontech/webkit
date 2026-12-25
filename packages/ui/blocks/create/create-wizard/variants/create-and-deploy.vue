<script setup lang="ts">
  import { onScopeDispose, ref } from 'vue'

  import type { ServiceWizardPickerList } from '../lib/service-wizard'
  import ServiceWizard from '../parts/service-wizard.vue'

  const emit = defineEmits<{
    cancel: [event: MouseEvent | KeyboardEvent]
  }>()

  const loading = ref(false)
  const loadingMore = ref<ServiceWizardPickerList | ''>('')
  const timers = new Set<ReturnType<typeof setTimeout>>()

  const later = (run: () => void, delay: number) => {
    const timer = setTimeout(() => {
      timers.delete(timer)
      run()
    }, delay)
    timers.add(timer)
  }

  const onLoadMore = (_event: MouseEvent, list: ServiceWizardPickerList) => {
    loadingMore.value = list
    later(() => (loadingMore.value = ''), 420)
  }

  const onSubmit = () => {
    loading.value = true
    later(() => (loading.value = false), 1200)
  }

  onScopeDispose(() => timers.forEach(clearTimeout))
</script>

<template>
  <ServiceWizard
    :loading="loading"
    :loading-more="loadingMore"
    @load-more="onLoadMore"
    @submit="onSubmit"
    @cancel="(event: MouseEvent | KeyboardEvent) => emit('cancel', event)"
  />
</template>
