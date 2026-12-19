<script setup>
  import Trace from '@aziontech/ui/trace'
  import { ref } from 'vue'

  const spans = [
    { id: 'root', name: 'image-resizer', service: 'Function', start: 0, duration: 412 },
    {
      id: 'fetch',
      parentId: 'root',
      name: 'fetch-origin',
      service: 'Network',
      start: 16,
      duration: 186
    },
    { id: 'encode', parentId: 'root', name: 'encode', service: 'Compute', start: 256, duration: 92 }
  ]

  const failed = ref(true)
</script>

<template>
  <Trace
    :spans="failed ? [] : spans"
    :error="failed ? 'The trace service did not answer. Check your connection and try again.' : ''"
    aria-label="Trace of the test run"
    @retry="failed = false"
  />
</template>
