<script setup>
  import Illustration from '@aziontech/ui/illustration'
  import MediaSplit from '@aziontech/ui/media-split'
</script>

<template>
  <div class="max-w-(--container-lg)">
    <MediaSplit
      orientation="vertical"
      variant="media-start"
      eyebrow="Deployment"
      title="Deploy from a template."
      description="Pick a template, connect a repository and ship the first version in minutes."
    >
      <template #media>
        <Illustration name="quick-start-with-templates" />
      </template>
    </MediaSplit>
  </div>
</template>
