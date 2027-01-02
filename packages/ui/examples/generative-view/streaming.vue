<script setup lang="ts">
  import GenerativeView from '@aziontech/ui/generative-view'
  import type { GenerativeTree } from '@aziontech/ui/utils/generative'

  const tree: GenerativeTree = [
    {
      component: 'StatTileGroup',
      key: 'traffic',
      props: { ariaLabel: 'Traffic on shop.example.com, last hour' },
      children: [
        { component: 'StatTile', key: 'requests', props: { label: 'Requests', value: 182400 } },
        {
          component: 'StatTile',
          key: 'hit-ratio',
          props: { label: 'Cache hit ratio', value: 94.2, unit: '%' }
        }
      ]
    },
    {
      component: 'KeyValueList',
      key: 'workload',
      props: { ariaLabel: 'Workload details' },
      children: [
        {
          component: 'KeyValueListItem',
          key: 'name',
          props: { label: 'Workload' },
          children: ['acme-store']
        },
        { component: 'KeyValueListItem', key: 'domain', props: {} }
      ]
    },
    { component: 'Bar' }
  ]
</script>

<template>
  <GenerativeView
    :tree="tree"
    streaming
    aria-label="Traffic for acme-store"
  />
</template>
