<script setup>
  import LogViewer from '@aziontech/ui/log-viewer'
  import { ref } from 'vue'

  const lines = [
    { id: '1', time: '13:47:33', type: 'text', message: 'Deploy started' },
    { id: '2', time: '13:47:41', type: 'success', message: 'Build finished' },
    { id: '3', time: '13:47:44', type: 'text', message: 'Deployed to https://app.example.com' }
  ]
  const search = ref('timeout')
</script>

<template>
  <div class="h-[320px]">
    <LogViewer
      v-model:search="search"
      :lines="lines"
      class="h-full"
    >
      <LogViewer.Header />
      <LogViewer.Content />
    </LogViewer>
  </div>
</template>
