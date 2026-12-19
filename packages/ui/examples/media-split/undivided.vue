<script setup>
  import Illustration from '@aziontech/ui/illustration'
  import MediaSplit from '@aziontech/ui/media-split'
</script>

<template>
  <MediaSplit
    fill="surface"
    :divided="false"
    eyebrow="Runtime"
    title="Run JavaScript and WebAssembly in every location."
    description="Functions start in milliseconds and scale with the traffic, with no server to provision."
  >
    <template #media>
      <Illustration name="runtime" />
    </template>
  </MediaSplit>
</template>
