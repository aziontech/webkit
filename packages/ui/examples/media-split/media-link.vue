<script setup>
  import Button from '@aziontech/ui/button'
  import Illustration from '@aziontech/ui/illustration'
  import MediaSplit from '@aziontech/ui/media-split'
</script>

<template>
  <MediaSplit
    media-href="/site/docs"
    eyebrow="Deployment"
    title="Build AI applications on the same platform."
    description="Run models, agents and their tools next to your users, and read the guide to ship the first one."
  >
    <template #media>
      <Illustration name="ai-applications" />
    </template>
    <template #actions>
      <Button
        label="Read the guide"
        variant="outline"
        icon="az az-chevron-right"
        icon-position="trailing"
        animated
        href="/site/docs"
      />
    </template>
  </MediaSplit>
</template>
