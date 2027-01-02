<script setup>
  import Button from '@aziontech/ui/button'
  import Illustration from '@aziontech/ui/illustration'
  import MediaSplit from '@aziontech/ui/media-split'
</script>

<template>
  <div class="flex flex-col gap-(--spacing-2xl)">
    <MediaSplit
      size="medium"
      eyebrow="Deployment"
      title="Go from repository to running application in three steps."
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
      </template>
    </MediaSplit>
    <MediaSplit
      size="large"
      eyebrow="Deployment"
      title="Go from repository to running application in three steps."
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
      </template>
    </MediaSplit>
  </div>
</template>
