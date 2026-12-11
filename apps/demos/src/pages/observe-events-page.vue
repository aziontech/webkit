<script setup lang="ts">
  import { toast } from '@aziontech/ui/toast'
  import { ref } from 'vue'

  import EventsExplorer from '../blocks/view-events-explorer.vue'

  const selectedKey = ref('')
  const loading = ref(false)
  let refreshTimer: ReturnType<typeof setTimeout> | undefined

  const refresh = () => {
    if (loading.value) return
    loading.value = true
    clearTimeout(refreshTimer)
    refreshTimer = setTimeout(() => {
      loading.value = false
    }, 700)
  }
</script>

<template>
  <EventsExplorer
    v-model:selected-key="selectedKey"
    :loading="loading"
    @refresh="refresh"
    @retry="refresh"
    @load-more="toast.info('Loading older events is not part of this mock.')"
  />
</template>
