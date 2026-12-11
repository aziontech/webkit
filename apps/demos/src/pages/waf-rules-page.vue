<script setup lang="ts">
  import { ref } from 'vue'

  import { sampleMatches } from '../blocks/view-waf-tuning.sample'
  import ViewWafTuning, {
    type WafTuningAllowPayload,
    type WafTuningMatch,
    type WafTuningRange
  } from '../blocks/view-waf-tuning.vue'

  const matches: WafTuningMatch[] = sampleMatches.map((match) => ({ ...match }))
  const range = ref<WafTuningRange>('24h')
  const loading = ref(false)
  const allowing = ref(false)

  const refresh = () => {
    if (loading.value) return
    loading.value = true
    setTimeout(() => {
      loading.value = false
    }, 600)
  }

  const onAllow = (_event: Event, payload: WafTuningAllowPayload) => {
    if (!payload.matches.length) return
    allowing.value = true
    setTimeout(() => {
      allowing.value = false
    }, 700)
  }
</script>

<template>
  <ViewWafTuning
    v-model:range="range"
    :matches="matches"
    :loading="loading"
    :allowing="allowing"
    @refresh="refresh"
    @retry="refresh"
    @allow="onAllow"
  />
</template>
