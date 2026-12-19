import type { DiagramSpec } from '../../components/marketing/diagram/types'

const spec: DiagramSpec = {
  ariaLabel:
    'SaaS users from three tenants reach app.example.com on Azion; a function routes each request by tenant and only that tenant’s query reaches the database',
  nodes: [
    {
      key: 'users',
      type: 'pill',
      title: 'SaaS users',
      icon: 'az az-users',
      active: true
    },
    {
      key: 'workload',
      type: 'card',
      eyebrow: 'Workload',
      title: 'app.example.com',
      icon: 'az az-workloads',
      status: {
        label: '3 tenants',
        severity: 'info'
      },
      active: true
    },
    {
      key: 'function',
      type: 'card',
      eyebrow: 'Functions',
      title: 'Route by tenant',
      icon: 'az az-functions',
      active: true,
      lit: true
    },
    {
      key: 'database',
      type: 'item',
      eyebrow: 'Database',
      title: 'acme-tenants',
      icon: 'az az-database',
      active: true
    }
  ],
  layout: {
    gap: 'wide',
    row: [
      {
        node: 'users'
      },
      {
        group: 'azion',
        label: 'Azion',
        content: {
          row: [
            {
              node: 'workload'
            },
            {
              node: 'function'
            }
          ]
        }
      },
      {
        node: 'database'
      }
    ]
  },
  edges: [
    {
      from: 'users',
      to: 'workload',
      active: true
    },
    {
      from: 'workload',
      to: 'function',
      active: true
    },
    {
      from: 'function',
      to: 'database',
      label: 'tenant_id',
      active: true
    }
  ]
}

export default spec
