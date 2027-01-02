<script setup>
  import UploadProgress from '@aziontech/ui/upload-progress'
  import { ref } from 'vue'

  const open = ref(false)

  const items = [
    { id: 'logo', name: 'logo.svg', size: 4210, status: 'success' },
    { id: 'app', name: 'app.js', size: 248_320, status: 'running', progress: 64 },
    { id: 'hero', name: 'hero.webp', size: 1_482_000, status: 'pending' }
  ]
</script>

<template>
  <div class="w-full max-w-(--container-xs)">
    <UploadProgress
      v-model:open="open"
      :items="items"
      :floating="false"
    />
  </div>
</template>
