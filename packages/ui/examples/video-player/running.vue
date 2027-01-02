<script setup>
  import VideoPlayer from '@aziontech/ui/video-player'
</script>

<template>
  <VideoPlayer
    class="max-w-(--container-md)"
    status="running"
    :progress="42"
    aria-label="Product tour, generating"
  />
</template>
