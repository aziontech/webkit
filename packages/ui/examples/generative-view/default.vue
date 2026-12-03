<script setup lang="ts">
  import GenerativeView from '@aziontech/ui/generative-view'
  import type { GenerativeTree } from '@aziontech/ui/utils/generative'

  const tree: GenerativeTree = [
    {
      component: 'StatTileGroup',
      key: 'traffic',
      props: { ariaLabel: 'Traffic on shop.example.com, last hour' },
      children: [
        {
          component: 'StatTile',
          key: 'requests',
          props: { label: 'Requests', value: 182400, delta: 4.2 }
        },
        {
          component: 'StatTile',
          key: 'hit-ratio',
          props: { label: 'Cache hit ratio', value: 94.2, unit: '%' }
        },
        {
          component: 'StatTile',
          key: 'errors',
          props: { label: 'Error rate', value: 0.3, unit: '%', inverse: true }
        }
      ]
    },
    {
      component: 'KeyValueList',
      key: 'workload',
      props: { ariaLabel: 'Workload details', variant: 'split' },
      children: [
        {
          component: 'KeyValueListItem',
          key: 'name',
          props: { label: 'Workload' },
          children: ['acme-store']
        },
        {
          component: 'KeyValueListItem',
          key: 'domain',
          props: { label: 'Domain' },
          children: ['shop.example.com']
        },
        {
          component: 'KeyValueListItem',
          key: 'status',
          props: { label: 'Status' },
          children: [
            { component: 'StatusIndicator', props: { severity: 'success', label: 'Active' } }
          ]
        }
      ]
    }
  ]
</script>

<template>
  <GenerativeView
    :tree="tree"
    aria-label="Traffic for acme-store"
  />
</template>
