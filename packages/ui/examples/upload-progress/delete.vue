<script setup>
  import UploadProgress from '@aziontech/ui/upload-progress'

  const items = [
    { id: 'a', name: 'archive/2025-q1.zip', size: 12_400_000, status: 'success' },
    { id: 'b', name: 'archive/2025-q2.zip', size: 13_100_000, status: 'running', progress: 70 },
    { id: 'c', name: 'archive/2025-q3.zip', size: 11_800_000, status: 'pending' }
  ]
</script>

<template>
  <div class="w-full max-w-(--container-xs)">
    <UploadProgress
      :items="items"
      operation="delete"
      :floating="false"
    />
  </div>
</template>
