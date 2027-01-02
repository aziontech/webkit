<script setup>
  import Button from '@aziontech/ui/button'
  import Illustration from '@aziontech/ui/illustration'
  import MediaSplit from '@aziontech/ui/media-split'
</script>

<template>
  <MediaSplit
    eyebrow="Deployment"
    title="Start from a template or from your own repository."
    description="Deploy a ready-made template in one step, or import a repository from GitHub and ship every push."
  >
    <template #media>
      <Illustration name="quick-start-with-templates" />
    </template>
    <template #actions>
      <Button
        label="Read the guide"
        variant="secondary"
        href="/site/docs"
      />
      <Button
        label="See GitHub"
        variant="outline"
        icon="az az-github"
        href="https://github.com/aziontech"
      />
    </template>
  </MediaSplit>
</template>
