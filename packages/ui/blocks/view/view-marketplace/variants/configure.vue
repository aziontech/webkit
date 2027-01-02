<script setup lang="ts">
  import { toast } from '@aziontech/ui/toast'
  import { ref } from 'vue'

  import ConfigurePage, { type WaitingRoomSettings } from '../parts/configure-page.vue'
  import { sampleWaitingRoomSettings } from '../sample'

  const settings = ref<WaitingRoomSettings>({ ...sampleWaitingRoomSettings })
  const loading = ref(false)

  const onSubmit = (values: WaitingRoomSettings) => {
    loading.value = true
    setTimeout(() => {
      settings.value = values
      loading.value = false
      toast.success('Waiting Room settings saved.', {
        description: values.enabled
          ? `storefront queues visitors above ${values.capacity} requests per second.`
          : 'The queue is off; every visitor goes straight in.'
      })
    }, 800)
  }
</script>

<template>
  <ConfigurePage
    :settings="settings"
    :loading="loading"
    @submit="onSubmit"
  />
</template>
