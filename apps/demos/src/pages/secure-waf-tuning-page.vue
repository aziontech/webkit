<script setup lang="ts">
  import { ref } from 'vue'

  import { sampleMatches } from '../blocks/view-waf-tuning.sample'
  import WafTuning from '../blocks/view-waf-tuning.vue'

  const loading = ref(false)
  const allowing = ref(false)
  let refreshTimer: ReturnType<typeof setTimeout> | undefined

  const refresh = () => {
    if (loading.value) return
    loading.value = true
    clearTimeout(refreshTimer)
    refreshTimer = setTimeout(() => {
      loading.value = false
    }, 700)
  }

  const onAllow = () => {
    if (allowing.value) return
    allowing.value = true
    setTimeout(() => {
      allowing.value = false
    }, 900)
  }
</script>

<template>
  <WafTuning
    :matches="sampleMatches"
    :loading="loading"
    :allowing="allowing"
    @refresh="refresh"
    @retry="refresh"
    @allow="onAllow"
  />
</template>
