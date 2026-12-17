<script setup>
  import VideoPlayer from '@aziontech/ui/video-player'
  import { ref } from 'vue'

  const status = ref('error')

  const onRetry = () => {
    status.value = 'pending'
  }
</script>

<template>
  <VideoPlayer
    class="max-w-(--container-md)"
    :status="status"
    error="The model stopped before the video was done, so nothing was saved."
    aria-label="Product tour, failed"
    retryable
    @retry="onRetry"
  />
</template>
