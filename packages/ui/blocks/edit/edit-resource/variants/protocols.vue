<script setup lang="ts">
  import { onScopeDispose, ref } from 'vue'

  import ProtocolsPage from '../parts/protocols-page.vue'
  import { sampleProtocolSettings, sampleRevocationLists, sampleTrustedCas } from '../sample'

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
    :record="sampleProtocolSettings"
    :trusted-cas="sampleTrustedCas"
    :revocation-lists="sampleRevocationLists"
    :loading="loading"
    @submit="onSubmit"
  />
</template>
