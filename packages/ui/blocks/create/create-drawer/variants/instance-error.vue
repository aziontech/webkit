<script setup lang="ts">
  import { ref } from 'vue'

  import FunctionInstanceDrawer from '../parts/function-instance-drawer.vue'
  import { sampleFunctionInstances, sampleFunctions } from '../sample'

  const open = ref(true)
  const loading = ref(false)
  const error = ref('The request timed out. Check your connection and retry.')

  const onRetry = () => {
    error.value = ''
    loading.value = true
    setTimeout(() => {
      loading.value = false
    }, 600)
  }
</script>

<template>
  <FunctionInstanceDrawer
    v-model:open="open"
    :instances="sampleFunctionInstances"
    :functions="sampleFunctions"
    edit-key="instance-1"
    :instance-loading="loading"
    :instance-error="error"
    @retry="onRetry"
  />
</template>
