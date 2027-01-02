<script setup>
  import Illustration from '@aziontech/ui/illustration'
  import MediaSplit from '@aziontech/ui/media-split'
</script>

<template>
  <MediaSplit
    texture="dither"
    texture-fade="edges"
    eyebrow="Delivery"
    title="Serve media from a cache that is already warm."
    description="Video and images reach every reader from the location closest to them, and the origin stays quiet."
  >
    <template #media>
      <Illustration name="content-and-media-delivery" />
    </template>
  </MediaSplit>
</template>
