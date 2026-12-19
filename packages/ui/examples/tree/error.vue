<script setup>
  import Tree from '@aziontech/ui/tree'
  import { ref } from 'vue'

  const error = ref('The storage service did not answer. Check your connection and try again.')
  const loading = ref(false)

  const onRetry = () => {
    error.value = ''
    loading.value = true
  }
</script>

<template>
  <div class="max-w-(--container-sm)">
    <Tree
      :items="[]"
      :error="error"
      :loading="loading"
      aria-label="Bucket objects"
      @retry="onRetry"
    />
  </div>
</template>
