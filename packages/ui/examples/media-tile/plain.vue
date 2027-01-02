<script setup>
  import CardGridRoot from '@aziontech/ui/card-grid-root'
  import Illustration from '@aziontech/ui/illustration'
  import MediaTile from '@aziontech/ui/media-tile'
</script>

<template>
  <CardGridRoot
    variant="divider"
    :columns="2"
  >
    <MediaTile
      variant="plain"
      title="Server-side and partial pre-rendering."
      description="Render the page closer to the request, so the first view arrives without waiting on a round trip to origin."
    >
      <template #media>
        <Illustration name="modern-frontends" />
      </template>
    </MediaTile>
    <MediaTile
      variant="plain"
      title="Middleware."
      description="Run auth, redirects and rewrites on the way in, before the request reaches the application behind them."
    >
      <template #media>
        <Illustration name="runtime" />
      </template>
    </MediaTile>
  </CardGridRoot>
</template>
