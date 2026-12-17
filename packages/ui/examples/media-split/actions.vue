<script setup>
  import Button from '@aziontech/ui/button'
  import Illustration from '@aziontech/ui/illustration'
  import MediaSplit from '@aziontech/ui/media-split'
</script>

<template>
  <MediaSplit
    eyebrow="Deployment"
    title="Go from repository to running application in three steps."
    description="Pick a method, point at a repository, then name the application and deploy it."
  >
    <template #media>
      <Illustration name="quick-start-with-templates" />
    </template>
    <template #actions>
      <Button
        label="Read the guide"
        variant="secondary"
        icon="az az-chevron-right"
        icon-position="trailing"
        animated
        href="/site/docs"
      />
    </template>
  </MediaSplit>
</template>
