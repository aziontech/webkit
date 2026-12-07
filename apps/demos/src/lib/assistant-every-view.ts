import type { GenerativeNode, GenerativeTree } from '@aziontech/ui/utils/generative'

const card = (key: string, title: string, children: GenerativeNode[]): GenerativeNode => ({
  component: 'Card',
  key,
  props: { title },
  children
})

const fact = (key: string, label: string, value: GenerativeNode | string): GenerativeNode => ({
  component: 'KeyValueListItem',
  key,
  props: { label },
  children: [value]
})

const deployRow = (
  key: string,
  title: string,
  when: string,
  code: number,
  vendor: string
): GenerativeNode => ({
  component: 'Item',
  key,
  children: [
    {
      component: 'ItemMedia',
      key: 'media',
      children: [{ component: 'ThirdPartyLogo', key: 'vendor', props: { name: vendor } }]
    },
    {
      component: 'ItemContent',
      key: 'content',
      children: [
        { component: 'ItemTitle', key: 'title', children: [title] },
        {
          component: 'ItemDescription',
          key: 'when',
          children: [{ component: 'Timestamp', key: 'time', props: { value: when, format: 'utc' } }]
        }
      ]
    },
    {
      component: 'ItemActions',
      key: 'actions',
      children: [{ component: 'StatusCode', key: 'code', props: { code, method: 'GET' } }]
    }
  ]
})

const logLines = [
  ['1', '10:02:11', 'text', 'Installing dependencies'],
  ['2', '10:02:19', 'text', 'Building acme-store'],
  ['3', '10:02:41', 'success', 'Build finished in 30 s']
].map(([id, time, type, message]) => ({ id, time, type, message }))

const spans = [
  { id: 'request', name: 'GET /checkout', start: 0, duration: 182, status: 'success' },
  {
    id: 'cache',
    parentId: 'request',
    name: 'Cache lookup',
    start: 2,
    duration: 6,
    status: 'success'
  },
  {
    id: 'function',
    parentId: 'request',
    name: 'checkout function',
    start: 10,
    duration: 160,
    status: 'success'
  }
]

const files = [
  {
    id: 'src',
    label: 'src',
    icon: 'az az-folder',
    children: [
      { id: 'index', label: 'index.ts', icon: 'az az-file' },
      { id: 'cart', label: 'cart.ts', icon: 'az az-file' }
    ]
  },
  { id: 'config', label: 'azion.config.ts', icon: 'az az-file' }
]

const deploysPerDay = Array.from({ length: 28 }, (_, day) => ({
  date: `2026-11-${String(day + 1).padStart(2, '0')}`,
  count: (day * 7) % 5
}))

export const everyComponent: GenerativeTree = [
  { component: 'Eyebrow', key: 'eyebrow', children: ['acme-store at a glance'] },
  {
    component: 'BentoGrid',
    key: 'overview',
    props: { columns: 2, mobileColumns: 1, ariaLabel: 'Overview of acme-store' },
    children: [
      {
        component: 'BentoGridCell',
        key: 'team',
        children: [
          card('team', 'Team', [
            {
              component: 'AvatarGroup',
              key: 'people',
              props: {
                ariaLabel: 'People on acme-store',
                max: 3,
                items: [{ name: 'Jane Doe' }, { name: 'John Smith' }, { name: 'Alex Morgan' }]
              }
            },
            { component: 'Avatar', key: 'owner', props: { label: 'Jane Doe', size: 'small' } }
          ])
        ]
      },
      {
        component: 'BentoGridCell',
        key: 'facts',
        children: [
          {
            component: 'KeyValueList',
            key: 'facts',
            props: { ariaLabel: 'Facts about acme-store' },
            children: [
              fact('priority', 'Ticket priority', {
                component: 'PriorityTag',
                key: 'tag',
                props: { priority: 'high' }
              }),
              fact('shortcut', 'Open search', {
                component: 'Kbd',
                key: 'kbd',
                props: { meta: true, keys: ['K'] }
              }),
              fact('check', 'TLS check', {
                component: 'OutcomeIcon',
                key: 'ok',
                props: { severity: 'success', ariaLabel: 'Passed' }
              }),
              fact('id', 'Workload ID', {
                component: 'CopyText',
                key: 'id',
                props: { value: 'wl-4821', ariaLabel: 'Copy the workload ID' }
              })
            ]
          }
        ]
      }
    ]
  },
  {
    component: 'CardGrid',
    key: 'billing',
    props: { variant: 'frame', columns: 2, mobileColumns: 1 },
    children: [
      {
        component: 'CardGridCell',
        key: 'total',
        children: [
          {
            component: 'CurrencyAmount',
            key: 'amount',
            props: { value: '1,284.50', prefix: '$', suffix: 'this month' }
          }
        ]
      },
      {
        component: 'CardGridCell',
        key: 'card',
        children: [
          {
            component: 'PaymentBrand',
            key: 'brand',
            props: { brand: 'visa', ariaLabel: 'Visa card on file' }
          },
          {
            component: 'CopyButton',
            key: 'copy',
            props: { value: 'INV-2026-11', ariaLabel: 'Copy the invoice number' }
          }
        ]
      }
    ]
  },
  {
    component: 'ItemGroup',
    key: 'deploys',
    children: [
      deployRow('github', 'Deploy from GitHub', '2026-12-01T10:02:00Z', 200, 'GitHub'),
      deployRow('gitlab', 'Deploy from GitLab', '2026-11-30T16:40:00Z', 304, 'GitLab')
    ]
  },
  card('changes', 'Recent changes', [
    {
      component: 'ItemList',
      key: 'list',
      children: [
        {
          component: 'Item',
          key: 'rule',
          children: [
            {
              component: 'ItemHeader',
              key: 'header',
              children: [{ component: 'Tag', key: 'tag', props: { label: 'Firewall' } }]
            },
            {
              component: 'ItemContent',
              key: 'content',
              children: [{ component: 'ItemTitle', key: 'title', children: ['Rule set updated'] }]
            },
            {
              component: 'ItemActions',
              key: 'actions',
              children: [
                {
                  component: 'Link',
                  key: 'open',
                  props: { label: 'Open the rule set' },
                  action: { name: 'openUrl', args: { url: '/firewall/rules' } }
                }
              ]
            },
            {
              component: 'ItemFooter',
              key: 'footer',
              children: ['Changed by Jane Doe']
            }
          ]
        }
      ]
    }
  ]),
  { component: 'Separator', key: 'build-rule', props: { label: 'Last build' } },
  {
    component: 'Stepper',
    key: 'steps',
    props: { ariaLabel: 'Deploy of acme-store', modelValue: 'deploy' },
    children: [
      {
        component: 'StepperStep',
        key: 'build',
        props: { value: 'build', title: 'Build', status: 'success' }
      },
      {
        component: 'StepperStep',
        key: 'test',
        props: { value: 'test', title: 'Test', status: 'success' }
      },
      {
        component: 'StepperStep',
        key: 'deploy',
        props: {
          value: 'deploy',
          title: 'Deploy',
          description: 'Rolling out to the edge',
          status: 'running'
        }
      }
    ]
  },
  {
    component: 'Tabs',
    key: 'build',
    props: { defaultValue: 'logs' },
    children: [
      {
        component: 'TabsList',
        key: 'list',
        children: [
          { component: 'TabsTrigger', key: 'logs', props: { value: 'logs', label: 'Logs' } },
          { component: 'TabsTrigger', key: 'trace', props: { value: 'trace', label: 'Trace' } },
          { component: 'TabsTrigger', key: 'files', props: { value: 'files', label: 'Files' } }
        ]
      },
      {
        component: 'TabsContent',
        key: 'logs',
        props: { value: 'logs' },
        children: [{ component: 'LogViewer', key: 'log', props: { lines: logLines } }]
      },
      {
        component: 'TabsContent',
        key: 'trace',
        props: { value: 'trace' },
        children: [
          {
            component: 'Trace',
            key: 'trace',
            props: { spans, ariaLabel: 'Trace of GET /checkout' }
          }
        ]
      },
      {
        component: 'TabsContent',
        key: 'files',
        props: { value: 'files' },
        children: [
          {
            component: 'Tree',
            key: 'tree',
            props: { items: files, ariaLabel: 'Files of the build' }
          }
        ]
      }
    ]
  },
  {
    component: 'ChartCard',
    key: 'map',
    props: { ariaLabel: 'Share of requests by country' },
    children: [
      {
        component: 'MapChart',
        key: 'countries',
        props: {
          valueFormat: 'percent',
          ariaLabel: 'Share of requests by country',
          regions: [
            { id: 'BR', value: 38.4 },
            { id: 'US', value: 24.1 },
            { id: 'DE', value: 12.7 }
          ]
        }
      }
    ]
  },
  {
    component: 'ContributionGraph',
    key: 'deploys-per-day',
    props: {
      items: deploysPerDay,
      endDate: '2026-11-28',
      ariaLabel: 'Deploys per day of acme-store'
    }
  },
  {
    component: 'MessageThread',
    key: 'ticket',
    props: { ariaLabel: 'Ticket 4821' },
    children: [
      {
        component: 'MessageThreadGroup',
        key: 'earlier',
        props: { count: 1 },
        children: [
          {
            component: 'MessageThreadItem',
            key: 'first',
            props: { author: 'Alex Morgan', channel: 'email', timestamp: '2026-11-30T09:00:00Z' },
            children: ['The new prices do not show on the storefront.']
          }
        ]
      },
      {
        component: 'MessageThreadItem',
        key: 'reply',
        props: {
          author: 'Jane Doe',
          from: 'agent',
          channel: 'email',
          timestamp: '2026-11-30T10:15:00Z'
        },
        children: ['I purged the cache of acme-store; the prices show now.']
      },
      {
        component: 'MessageThreadItem',
        key: 'solved',
        props: { type: 'event', timestamp: '2026-11-30T10:16:00Z' },
        children: ['Status changed to Solved']
      }
    ]
  },
  {
    component: 'CardGrid',
    key: 'integrations',
    props: { columns: 2, mobileColumns: 1 },
    children: [
      {
        component: 'IntegrationCard',
        key: 'github',
        props: {
          title: 'GitHub',
          logoName: 'GitHub',
          vendor: 'GitHub',
          description: 'Deploy acme-store on every push to main.',
          installed: true
        },
        action: { name: 'openUrl', args: { url: '/integrations/github' } }
      },
      card('scan', 'Open on your phone', [
        {
          component: 'QrCode',
          key: 'qr',
          props: { value: 'https://acme-store.example.com', ariaLabel: 'QR code of acme-store' }
        }
      ])
    ]
  }
]
