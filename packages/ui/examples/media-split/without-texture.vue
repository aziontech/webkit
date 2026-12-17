<script setup>
  import Illustration from '@aziontech/ui/illustration'
  import MediaSplit from '@aziontech/ui/media-split'
</script>

<template>
  <MediaSplit
    texture="none"
    eyebrow="Frontends"
    title="Render pages beside the reader."
    description="Server-side rendering and middleware run in every location, so the first view arrives without a round trip to origin."
  >
    <template #media>
      <Illustration name="modern-frontends" />
    </template>
  </MediaSplit>
</template>
