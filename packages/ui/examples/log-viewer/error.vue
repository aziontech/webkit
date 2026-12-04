<script setup>
  import LogViewer from '@aziontech/ui/log-viewer'
  import { ref } from 'vue'

  const lines = [
    { id: '1', time: '13:47:33', type: 'text', message: 'Deploy started successfully!' },
    { id: '2', time: '13:47:41', type: 'success', message: 'Build finished' },
    {
      id: '3',
      time: '13:47:43',
      type: 'text',
      level: 'warn',
      message: 'Bundle larger than recommended'
    }
  ]
  const failed = ref(true)
  const search = ref('')
</script>

<template>
  <LogViewer
    v-model:search="search"
    :lines="failed ? [] : lines"
    :error="failed ? 'The log service did not answer. Check your connection and try again.' : ''"
    @retry="failed = false"
  >
    <LogViewer.Header />
    <LogViewer.Content />
  </LogViewer>
</template>
