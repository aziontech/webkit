<script setup lang="ts">
  import { toast } from '@aziontech/ui/toast'
  import { computed, ref } from 'vue'
  import { useRoute } from 'vue-router'

  import { sampleWaitingRoomSettings } from '../blocks/view-marketplace.sample'
  import ConfigurePage, {
    type WaitingRoomSettings
  } from '../blocks/view-marketplace-configure-page.vue'
  import { findSolution } from '../lib/products'
  import NotFoundPage from './not-found-page.vue'

  const route = useRoute()
  const solution = computed(() => findSolution(route.params.id))
  const settings = ref<WaitingRoomSettings>({ ...sampleWaitingRoomSettings })
  const loading = ref(false)

  const onSubmit = (values: WaitingRoomSettings) => {
    loading.value = true
    setTimeout(() => {
      settings.value = values
      loading.value = false
      toast.success(`${solution.value?.name ?? 'Integration'} settings saved.`, { closable: true })
    }, 800)
  }
</script>

<template>
  <ConfigurePage
    v-if="solution"
    :settings="settings"
    :loading="loading"
    @submit="onSubmit"
  />
  <NotFoundPage v-else />
</template>
