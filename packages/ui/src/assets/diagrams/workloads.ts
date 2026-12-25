import type { DiagramSpec } from '../../components/marketing/diagram/types'

const spec: DiagramSpec = {
  ariaLabel:
    'A user reaches routing, which sends the request to the shop.example.com workload; a hit is served from cache and a miss goes to the origin',
  nodes: [
    {
      key: 'user',
      type: 'pill',
      title: 'User',
      icon: 'az az-user'
    },
    {
      key: 'routing',
      type: 'card',
      eyebrow: 'Routing',
      title: 'Nearest data center',
      icon: 'az az-directions'
    },
    {
      key: 'workload',
      type: 'card',
      eyebrow: 'Workload',
      title: 'shop.example.com',
      icon: 'az az-workloads',
      status: {
        label: 'Live',
        severity: 'success'
      },
      lit: true
    },
    {
      key: 'cache',
      type: 'item',
      eyebrow: 'Cache',
      title: 'Served from cache',
      icon: 'az az-layers'
    },
    {
      key: 'origin',
      type: 'item',
      eyebrow: 'Origin',
      title: 'origin.example.com',
      icon: 'az az-database'
    }
  ],
  layout: {
    gap: 'wide',
    row: [
      {
        node: 'user'
      },
      {
        node: 'routing'
      },
      {
        node: 'workload'
      },
      {
        branches: [
          {
            node: 'cache'
          },
          {
            node: 'origin'
          }
        ]
      }
    ]
  },
  edges: [
    {
      from: 'user',
      to: 'routing',
      active: true
    },
    {
      from: 'routing',
      to: 'workload',
      active: true
    },
    {
      from: 'workload',
      to: 'cache',
      label: 'hit',
      active: true
    },
    {
      from: 'workload',
      to: 'origin',
      label: 'miss'
    }
  ]
}

export default spec
