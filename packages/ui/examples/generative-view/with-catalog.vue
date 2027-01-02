<script setup>
  import shipped from '@aziontech/ui/catalog/generative.json'
  import GenerativeView from '@aziontech/ui/generative-view'

  const allowed = ['StatTileGroup', 'StatTile', 'Button']
  const catalog = {
    ...shipped,
    components: Object.fromEntries(
      Object.entries(shipped.components).filter(([name]) => allowed.includes(name))
    )
  }

  const tree = [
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
        }
      ]
    },
    {
      component: 'Chart',
      key: 'requests-chart',
      props: {
        labels: ['10:00', '10:15', '10:30', '10:45'],
        series: [{ id: 'requests', name: 'Requests', values: [42100, 45800, 47300, 47200] }]
      }
    }
  ]
</script>

<template>
  <GenerativeView
    :tree="tree"
    :catalog="catalog"
    aria-label="Traffic for acme-store"
  />
</template>
