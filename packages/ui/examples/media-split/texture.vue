<script setup>
  import Illustration from '@aziontech/ui/illustration'
  import MediaSplit from '@aziontech/ui/media-split'
</script>

<template>
  <MediaSplit
    texture="dots"
    texture-size="small"
    eyebrow="Observability"
    title="See every request as it happens."
    description="Metrics, logs and traces for each application arrive in real time, with no agent to install."
  >
    <template #media>
      <Illustration name="live-debugging" />
    </template>
  </MediaSplit>
</template>
