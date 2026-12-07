<script setup lang="ts">
  import GenerativeView from '@aziontech/ui/generative-view'
  import type { GenerativeTree } from '@aziontech/ui/utils/generative'

  const tree: GenerativeTree = [
    { component: 'StatTile', key: 'requests', props: { label: 'Requests', value: 182400 } },
    { component: 'StatTile', key: 'bandwidth', props: { label: 'Bandwidth', value: 'a lot' } },
    { component: 'Marquee', key: 'news', props: { label: 'Latest releases' } }
  ]
</script>

<template>
  <GenerativeView
    :tree="tree"
    aria-label="Traffic for acme-store"
  />
</template>
