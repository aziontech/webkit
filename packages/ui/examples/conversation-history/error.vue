<script setup>
  import ConversationHistory from '@aziontech/ui/conversation-history'
  import { ref } from 'vue'

  const error = ref('The history service did not answer. Check your connection and try again.')
  const loading = ref(false)

  const onRetry = () => {
    error.value = ''
    loading.value = true
  }
</script>

<template>
  <div class="w-full max-w-(--container-2xs)">
    <ConversationHistory
      :error="error"
      :loading="loading"
      searchable
      @retry="onRetry"
    />
  </div>
</template>
