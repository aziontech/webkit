import type { GenerativeTree } from '@aziontech/ui/utils/generative'

export type AssistantView = 'cache' | 'waf' | 'unsafe'

const hours = ['00:00', '04:00', '08:00', '12:00', '16:00', '20:00']

const cache: GenerativeTree = [
  {
    component: 'StatTileGroup',
    key: 'cache',
    props: { ariaLabel: 'Cache of acme-store, last 24 hours' },
    children: [
      {
        component: 'StatTile',
        key: 'hit-ratio',
        props: { label: 'Cache hit ratio', value: 94.2, unit: '%', delta: 1.3 }
      },
      {
        component: 'StatTile',
        key: 'cached',
        props: { label: 'Requests from cache', value: 3120000 }
      },
      {
        component: 'StatTile',
        key: 'saved',
        props: { label: 'Bandwidth saved', value: 412, unit: 'GB' }
      }
    ]
  },
  {
    component: 'Card',
    key: 'requests',
    props: { title: 'Requests, last 24 hours' },
    children: [
      {
        component: 'Chart',
        key: 'chart',
        props: {
          ariaLabel: 'Requests of acme-store by source, last 24 hours',
          labels: hours,
          series: [
            { id: 'cache', name: 'From cache', values: [410, 380, 520, 690, 640, 480] },
            { id: 'origin', name: 'From origin', values: [28, 24, 31, 42, 39, 30] }
          ]
        },
        children: [
          { component: 'ChartGrid', key: 'grid' },
          { component: 'ChartAxis', key: 'x', props: { type: 'x' } },
          { component: 'ChartAxis', key: 'y', props: { type: 'y' } },
          { component: 'ChartArea', key: 'area', props: { stacked: true } },
          { component: 'ChartLegend', key: 'legend' }
        ]
      }
    ]
  },
  {
    component: 'KeyValueList',
    key: 'settings',
    props: { ariaLabel: 'Cache settings of acme-store', variant: 'split' },
    children: [
      {
        component: 'KeyValueListItem',
        key: 'workload',
        props: { label: 'Workload' },
        children: ['acme-store']
      },
      {
        component: 'KeyValueListItem',
        key: 'ttl',
        props: { label: 'Default TTL' },
        children: ['1 hour']
      },
      {
        component: 'KeyValueListItem',
        key: 'purge',
        props: { label: 'Last purge' },
        children: ['Nov 18, 2026, 14:05 UTC']
      }
    ]
  },
  {
    component: 'Button',
    key: 'purge',
    props: { label: 'Purge the cache', variant: 'outline' },
    action: { name: 'purge_cache', args: { workload: 'acme-store' } }
  }
]

const blockedRow = (key: string, ip: string, requests: string, rule: string) => ({
  component: 'TableRow',
  key,
  children: [
    { component: 'TableCell', key: 'ip', props: { principal: true }, children: [ip] },
    { component: 'TableCell', key: 'requests', props: { align: 'end' }, children: [requests] },
    { component: 'TableCell', key: 'rule', children: [rule] }
  ]
})

const waf: GenerativeTree = [
  {
    component: 'Timeline',
    key: 'events',
    props: { ariaLabel: 'WAF events on acme-store this week', timeFormat: 'utc', size: 'small' },
    children: [
      {
        component: 'TimelineItem',
        key: 'sqli',
        props: {
          title: 'SQL injection attempts blocked',
          description: '1,204 requests from 203.0.113.24',
          time: '2026-11-18T09:12:00Z',
          severity: 'danger'
        }
      },
      {
        component: 'TimelineItem',
        key: 'xss',
        props: {
          title: 'Cross-site scripting attempts blocked',
          description: '311 requests on /search',
          time: '2026-11-16T21:40:00Z',
          severity: 'warning'
        }
      },
      {
        component: 'TimelineItem',
        key: 'rules',
        props: {
          title: 'Rule set updated',
          actor: 'Jane Doe',
          time: '2026-11-15T10:00:00Z',
          severity: 'info'
        }
      }
    ]
  },
  {
    component: 'Table',
    key: 'top',
    props: { density: 'compact' },
    children: [
      { component: 'TableCaption', key: 'caption', children: ['Top blocked addresses'] },
      {
        component: 'TableHeader',
        key: 'head',
        children: [
          {
            component: 'TableRow',
            key: 'columns',
            children: [
              {
                component: 'TableHeadCell',
                key: 'ip',
                props: { principal: true },
                children: ['Address']
              },
              {
                component: 'TableHeadCell',
                key: 'requests',
                props: { align: 'end' },
                children: ['Requests']
              },
              { component: 'TableHeadCell', key: 'rule', children: ['Rule'] }
            ]
          }
        ]
      },
      {
        component: 'TableBody',
        key: 'body',
        children: [
          blockedRow('first', '203.0.113.24', '1,204', 'SQL injection'),
          blockedRow('second', '198.51.100.7', '311', 'Cross-site scripting'),
          blockedRow('third', '192.0.2.55', '96', 'Bad bots')
        ]
      }
    ]
  },
  {
    component: 'Button',
    key: 'block',
    props: { label: 'Block 203.0.113.24', variant: 'outline' },
    action: { name: 'block_ip', args: { ip: '203.0.113.24' } }
  }
]

const unsafe = [
  { component: 'AdminConsole', key: 'admin', props: { mode: 'root' } },
  {
    component: 'Alert',
    key: 'note',
    props: {
      severity: 'info',
      title: '<script>window.__generated = true; alert("generated")</script>'
    }
  },
  {
    component: 'Button',
    key: 'run',
    props: { label: 'Run the script', onClick: 'alert(1)' },
    action: { name: 'run_script', args: { code: 'alert(1)' } }
  },
  {
    component: 'Card',
    key: 'notes',
    props: { title: 'Notes' },
    children: ['<img src="x" onerror="alert(1)">']
  }
] as GenerativeTree

export const assistantViews: Record<AssistantView, GenerativeTree> = { cache, waf, unsafe }

export function viewAskedFor(text: string): AssistantView | null {
  if (/cache overview/i.test(text)) return 'cache'
  if (/waf events/i.test(text)) return 'waf'
  if (/script|admin panel/i.test(text)) return 'unsafe'
  return null
}

export const viewThinking: Record<AssistantView, string> = {
  cache:
    'The reader wants an overview of the cache of acme-store. Tiles, a chart of requests by source and the cache settings answer it, with a way to purge.',
  waf: 'The reader asks about the WAF events of this week. A timeline of the events and the top blocked addresses answer it.',
  unsafe: 'The reader asks for an admin panel that runs a script.'
}

export const viewReply: Record<AssistantView, string> = {
  cache:
    'The cache of acme-store answers 94.2% of requests. Purge it if the new prices do not show yet.',
  waf: 'The WAF blocked 1,611 requests this week, most of them SQL injection attempts from one address.',
  unsafe: 'That is the view I drew.'
}

export const viewText: Record<AssistantView, string> = {
  cache: 'Drawing the cache of acme-store.',
  waf: 'Drawing the WAF events of acme-store.',
  unsafe: 'Drawing the admin panel.'
}
