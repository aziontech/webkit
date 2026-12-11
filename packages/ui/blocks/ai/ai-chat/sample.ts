import type { PromptInputMenuOption } from '@aziontech/ui/prompt-input'
import type { SourcesItem } from '@aziontech/ui/sources'
import type { SuggestionGroupItem } from '@aziontech/ui/suggestion-group'
import type { AiChatInterrupt, AiChatMessage, AiChatTool } from '@aziontech/ui/utils/ai-chat'
import type { GenerativeNode, GenerativeTree } from '@aziontech/ui/utils/generative'

import type { AiChatMetrics } from './parts/ai-chat-metrics-view.vue'
import type { AiChatStructuredField } from './parts/ai-chat-structured-fields.vue'

const at = (time: string): Date => new Date(`2026-11-19T${time}:00`)

const user = (id: string, text: string, time: string): AiChatMessage => ({
  id,
  role: 'user',
  parts: [{ type: 'text', content: text }],
  createdAt: at(time)
})

const assistant = (
  id: string,
  text: string,
  time: string,
  extra: { reasoning?: string; reasoningSeconds?: number; sources?: SourcesItem[] } = {}
): AiChatMessage => ({
  id,
  role: 'assistant',
  parts: [
    ...(extra.reasoning ? [{ type: 'thinking' as const, content: extra.reasoning }] : []),
    { type: 'text', content: text }
  ],
  createdAt: at(time),
  metadata: { reasoningSeconds: extra.reasoningSeconds, sources: extra.sources }
})

export const sampleCacheAnswer = [
  'Use **Real-Time Purge** with the *URL* type. It removes one object from every data center in a few seconds [1].',
  '',
  '1. Open Real-Time Purge from the products menu.',
  '2. Choose **URL** and paste the address.',
  '3. Select Purge.',
  '',
  'The same purge from the Azion CLI [2]:',
  '',
  '```bash',
  'azion purge urls --urls https://www.example.com/styles.css',
  '```'
].join('\n')

export const sampleErrorsAnswer = [
  'The **502** responses on storefront started at 14:05, when the TLS certificate of the origin `api.example.com` expired [1].',
  '',
  '| Time | 5xx rate | Cause |',
  '| --- | --- | --- |',
  '| 14:00 | 0.1% | — |',
  '| 14:05 | 38% | Origin certificate expired |',
  '',
  'Renew the certificate at the origin, or let the origin accept plain HTTP from the edge while you renew it.'
].join('\n')

export const sampleStreamingMessages: AiChatMessage[] = [
  user('m1', 'Why is storefront answering with 502 errors?', '14:12'),
  assistant('m2', sampleErrorsAnswer.slice(0, 120), '14:12', {
    reasoning:
      'The reader asks about errors on storefront. The error rate rose at 14:05; the certificate of the origin expired at the same minute.',
    reasoningSeconds: 2,
    sources: [
      {
        title: 'Troubleshooting 502 responses',
        href: 'https://www.azion.com/en/documentation/',
        description: 'A 502 means the edge reached the origin but got no valid answer back.',
        site: 'Azion',
        icon: 'az az-azion',
        publisher: 'Azion Technologies',
        publishedAt: '2026-09-14'
      }
    ]
  })
]

export const sampleInterruptedMessages: AiChatMessage[] = [
  user('m1', 'How do I purge the cache of one URL?', '10:41'),
  assistant('m2', sampleCacheAnswer.slice(0, 104), '10:41', {
    reasoning:
      'The question is about one URL, so a full purge would be too broad. Real-Time Purge by URL is the narrowest option, and the CLI does the same from a terminal.',
    reasoningSeconds: 2,
    sources: [
      {
        title: 'Real-Time Purge',
        href: 'https://www.azion.com/en/documentation/',
        description: 'Removes a cached object from every data center in a few seconds.',
        site: 'Azion',
        icon: 'az az-azion',
        publisher: 'Azion Technologies',
        publishedAt: '2026-03-02'
      },
      {
        title: 'aziontech/azion: purge',
        href: 'https://github.com/aziontech/azion',
        description: 'Purge URLs, wildcards and cache keys from a terminal.',
        site: 'GitHub',
        icon: 'az az-github'
      }
    ]
  })
]
export const sampleInterruptedError = 'The connection was interrupted before the response finished.'

const history: [string, string][] = [
  [
    'Which domains does storefront answer on?',
    'storefront answers on **www.example.com** and **shop.example.com**.'
  ],
  [
    'Is the certificate of shop.example.com valid?',
    'Yes. It is a Let’s Encrypt certificate, valid until **14 January**.'
  ],
  [
    'Can it renew on its own?',
    'Yes. Automatic renewal is on for both domains, 30 days before expiry.'
  ],
  [
    'How do I check the certificate from a terminal?',
    [
      '### 1. Read the dates with OpenSSL',
      '',
      'Connect to the domain and print the validity window of `shop.example.com`:',
      '',
      '```bash',
      'openssl s_client -connect shop.example.com:443 -servername shop.example.com </dev/null \\',
      '  | openssl x509 -noout -dates',
      '```',
      '',
      'The output has two lines:',
      '',
      '- `notBefore`: when the certificate became valid.',
      '- `notAfter`: when it expires.',
      '  - Renewal starts 30 days before this date.',
      '',
      '### 2. Check it with curl',
      '',
      '```bash',
      'curl -vI https://shop.example.com 2>&1 | grep -i "expire date"',
      '```',
      '',
      '**Important:** run both from outside your network, so you read the certificate the edge serves.'
    ].join('\n')
  ],
  ['What is the cache hit ratio today?', '**91%** over the last 24 hours, up from 87% last week.'],
  [
    'Which paths miss the cache most?',
    'The search pages under `/search`, because every query string is a new cache key.'
  ],
  [
    'How do I fix that?',
    'Set *Cache by query string* to **Allowlist** and keep only `q` and `page` [1]. Campaign parameters such as `utm_source` then stop creating new cache keys [2][3].'
  ]
]

const cacheKeySources: SourcesItem[] = [
  {
    title: 'Cache settings',
    href: 'https://www.azion.com/en/documentation/',
    description: 'Choose which query string parameters build the cache key of each path.',
    site: 'Azion',
    icon: 'az az-azion',
    publisher: 'Azion Technologies',
    publishedAt: '2026-08-21'
  },
  {
    title: 'aziontech/azion',
    href: 'https://github.com/aziontech/azion',
    description: 'Change the cache settings of an application from a terminal.',
    site: 'GitHub',
    publisher: 'aziontech',
    icon: 'az az-github'
  },
  {
    title: 'HTTP Caching (RFC 9111)',
    href: 'https://www.w3.org/Protocols/',
    description: 'Every distinct URL, query string included, is a separate entry in a cache.',
    site: 'W3C',
    publisher: 'World Wide Web Consortium',
    publishedAt: '2022-06-01'
  },
  {
    title: 'cache-control',
    href: 'https://www.npmjs.com/package/cache-control',
    description: 'Writes Cache-Control headers from a route table.',
    cited: false
  }
]

export const sampleLongThread: AiChatMessage[] = history.flatMap(
  ([question, answer], index): AiChatMessage[] => [
    user(`q${index}`, question, `09:${10 + index * 4}`),
    assistant(`a${index}`, answer, `09:${11 + index * 4}`, {
      reasoning: 'Reading the workload settings of storefront.',
      reasoningSeconds: 2,
      sources: index === history.length - 1 ? cacheKeySources : []
    })
  ]
)

export const sampleLongThreadFollowUps: SuggestionGroupItem[] = [
  { id: 'apply', label: 'Apply the allowlist to storefront', icon: 'az az-bolt' },
  { id: 'ratio', label: 'How much would the hit ratio improve?', icon: 'az az-chart-line' }
]

export const sampleSuggestions: SuggestionGroupItem[] = [
  { id: 'purge', label: 'How do I purge the cache of one URL?', icon: 'az az-bolt' },
  {
    id: 'errors',
    label: 'Why is storefront answering with 502 errors?',
    icon: 'az az-triangle-alert'
  },
  { id: 'deploy', label: 'Deploy a Next.js app from GitHub', icon: 'az az-github' }
]

export const sampleArtifactVersions: string[] = [
  'SELECT id, customer_id, total\nFROM orders\nORDER BY total DESC\nLIMIT 10;',
  "SELECT id, customer_id, total\nFROM orders\nWHERE created_at > now() - interval '7 days'\nORDER BY total DESC\nLIMIT 10;"
]

export const sampleArtifactThread: (AiChatMessage & { version?: number })[] = [
  user('q1', 'Write a query for the ten biggest orders', '10:00'),
  {
    ...assistant('a1', 'Here is a query for the ten biggest orders, newest total first.', '10:01'),
    version: 0
  },
  user('q2', 'Only this week', '10:02'),
  {
    ...assistant('a2', 'Done. Version 2 keeps the orders of the last seven days.', '10:03'),
    version: 1
  }
]

export const sampleArtifactFollowUps: SuggestionGroupItem[] = [
  { id: 'email', label: 'Show the customer email too', icon: 'az az-mail' },
  { id: 'items', label: 'Count the items of each order', icon: 'az az-list' }
]

export const sampleReportCsv =
  'ZGF0ZSxyZXF1ZXN0cyxjYWNoZSBoaXQgcmF0aW8KMjAyNi0xMS0xNiwxMjA0MzMxLDkwJQoyMDI2LTExLTE3LDExODcyMDIsOTElCjIwMjYtMTEtMTgsMTI1MTk0MCw5MiUK'

export const sampleAgentMessages: AiChatMessage[] = [
  user('q1', 'Find why checkout got slower this week', '15:20'),
  {
    id: 'act1',
    role: 'activity',
    parts: [
      {
        type: 'activity',
        activityType: 'search',
        content: { title: 'Reading the metrics of acme-store', status: 'success' }
      },
      {
        type: 'activity',
        activityType: 'compare',
        content: {
          title: 'Comparing the last two deployments',
          status: 'success',
          detail: 'Builds 1041 and 1042'
        }
      }
    ]
  },
  {
    id: 'a1',
    role: 'assistant',
    parts: [
      {
        type: 'activity',
        activityType: 'wait',
        content: { title: 'Waiting for your answer', status: 'pending' }
      },
      {
        type: 'subagent',
        subagent: {
          id: 'researcher-1',
          name: 'researcher',
          description: 'Comparing the two deployments',
          status: 'finished',
          input: { application: 'acme-store', builds: [1041, 1042] },
          messages: [
            {
              id: 'r1',
              role: 'assistant',
              parts: [
                {
                  type: 'text',
                  content:
                    'Build **1042** added a function on `/checkout` that calls `api.example.com` on every request.'
                }
              ]
            }
          ]
        }
      },
      {
        type: 'text',
        content:
          'Checkout slowed down when build 1042 went live: its new function waits on the origin for every request. I can cache the origin response or roll back to build 1041.'
      }
    ],
    createdAt: at('15:21')
  }
]

export const sampleAgentInterrupts: AiChatInterrupt[] = [
  {
    kind: 'generic',
    id: 'question-fix',
    message: 'How should I fix checkout?',
    metadata: {
      options: [
        { value: 'cache', label: 'Cache the origin response for 60 seconds' },
        { value: 'rollback', label: 'Roll back to build 1041' }
      ]
    },
    status: 'pending',
    errors: []
  }
]

export interface AiChatProject {
  id: string
  code: string
  title: string
  kind: 'workload' | 'dns' | 'firewall' | 'function' | 'storage'
  icon: string
  pinned?: boolean
  inCloud?: boolean
}

export interface AiChatProduct {
  label: string
  icon: string
}

export interface AiChatThreadChange {
  ref: string
  title: string
}

export interface AiChatThread {
  id: string
  title: string
  projectId: string
  updatedAt: string
  age: string
  environment: string
  modelLabel: string
  providerIcon: string
  products: string[]
  version?: string
  draft?: boolean
  snoozed?: boolean
  settled?: boolean
  changes?: AiChatThreadChange[]
}

export const sampleHistoryNow = '2026-11-19T12:00:00Z'

export const sampleProducts: Record<string, AiChatProduct> = {
  applications: { label: 'Applications', icon: 'az az-applications' },
  firewall: { label: 'Firewall', icon: 'az az-firewall' },
  functions: { label: 'Functions', icon: 'az az-functions' },
  waf: { label: 'WAF', icon: 'az az-waf' },
  'real-time-purge': { label: 'Real-Time Purge', icon: 'az az-real-time-purge' },
  'sql-database': { label: 'SQL Database', icon: 'az az-sql-database' },
  'edge-dns': { label: 'Edge DNS', icon: 'az az-edge-dns' },
  'object-storage': { label: 'Object Storage', icon: 'az az-object-storage' },
  'image-processor': { label: 'Image Processor', icon: 'az az-image-processor' }
}

export const sampleProjects: AiChatProject[] = [
  {
    id: 'workloads',
    code: 'WL',
    title: 'Workloads',
    kind: 'workload',
    icon: 'az az-workloads',
    pinned: true
  },
  { id: 'edge-dns', code: 'DN', title: 'Edge DNS', kind: 'dns', icon: 'az az-edge-dns' },
  { id: 'firewall', code: 'FW', title: 'Firewall', kind: 'firewall', icon: 'az az-firewall' },
  {
    id: 'functions',
    code: 'FN',
    title: 'Functions',
    kind: 'function',
    icon: 'az az-functions',
    inCloud: true
  },
  {
    id: 'storage',
    code: 'OS',
    title: 'Object Storage',
    kind: 'storage',
    icon: 'az az-object-storage',
    inCloud: true
  }
]

export const sampleThreads: AiChatThread[] = [
  {
    id: 'h1',
    title: 'Why does storefront return 502 errors?',
    projectId: 'workloads',
    updatedAt: '2026-11-19T11:48:00Z',
    age: '12m',
    environment: 'prod-us-east',
    modelLabel: 'Claude Opus 4.5',
    providerIcon: 'az-color az-claude',
    products: ['applications', 'firewall', 'functions'],
    draft: true,
    changes: [
      { ref: '#1170', title: 'feat(workload): renew origin TLS cert for api.example.com' },
      { ref: '#1200', title: 'fix(cache): allowlist q and page query params on /search' },
      { ref: '#1203', title: 'chore(edge): enable stale-while-revalidate fallback' }
    ]
  },
  {
    id: 'h7',
    title:
      'Checkout on acme-store times out for customers in the EU region after the latest deploy',
    projectId: 'workloads',
    updatedAt: '2026-11-19T11:05:00Z',
    age: '55m',
    environment: 'prod-eu-west',
    modelLabel: 'Azion Auto',
    providerIcon: 'az az-azion',
    products: ['applications', 'functions']
  },
  {
    id: 'h2',
    title: 'Purge the cache after a deploy',
    projectId: 'workloads',
    updatedAt: '2026-11-19T09:40:00Z',
    age: '2h',
    environment: 'prod-us-east',
    modelLabel: 'Gemini 4 Neon',
    providerIcon: 'az-color az-gemini',
    products: ['real-time-purge'],
    changes: [{ ref: '#1170', title: 'ci(purge): trigger Real-Time Purge on release tag' }]
  },
  {
    id: 'h3',
    title: 'A WAF rule for login attempts',
    projectId: 'firewall',
    updatedAt: '2026-11-18T17:15:00Z',
    age: '1d',
    environment: 'edge-global',
    modelLabel: 'Claude Sonnet 4',
    providerIcon: 'az-color az-claude',
    products: ['waf'],
    version: 'v42',
    changes: [{ ref: '#1142', title: 'sec(waf): rate-limit /auth/login to 20 req/min' }]
  },
  {
    id: 'h4',
    title: 'Top orders query for acme-store',
    projectId: 'functions',
    updatedAt: '2026-11-16T10:20:00Z',
    age: '3d',
    environment: 'edge-sql-eu',
    modelLabel: 'GPT-5.2',
    providerIcon: 'az-color az-openai',
    products: ['sql-database'],
    version: 'v7'
  },
  {
    id: 'h5',
    title: 'Move DNS records to Azion',
    projectId: 'edge-dns',
    updatedAt: '2026-11-04T14:05:00Z',
    age: '2w',
    environment: 'dns-anycast',
    modelLabel: 'Gemini 4 Carbon',
    providerIcon: 'az-color az-gemini',
    products: ['edge-dns']
  },
  {
    id: 'h6',
    title: 'Image optimization for docs-site',
    projectId: 'storage',
    updatedAt: '2026-09-28T08:30:00Z',
    age: '1mo',
    environment: 'media-bucket',
    modelLabel: 'Azion Auto',
    providerIcon: 'az az-azion',
    products: ['image-processor', 'object-storage'],
    settled: true
  }
]

export const sampleProviders: PromptInputMenuOption[] = [
  { value: 'azion', label: 'Azion AI', icon: 'az az-azion' },
  { value: 'google', label: 'Google', icon: 'az-color az-gemini' },
  { value: 'anthropic', label: 'Anthropic', icon: 'az-color az-claude' },
  { value: 'openai', label: 'OpenAI', icon: 'az-color az-openai' },
  { value: 'meta', label: 'Meta', icon: 'az-color az-meta' }
]

export const sampleModels: PromptInputMenuOption[] = [
  {
    value: 'gemini-4-neon',
    label: 'Gemini 4 Neon',
    provider: 'google',
    icon: 'az-color az-gemini',
    shortcut: '⌘1'
  },
  {
    value: 'gemini-4-carbon',
    label: 'Gemini 4 Carbon',
    provider: 'google',
    icon: 'az-color az-gemini',
    shortcut: '⌘2'
  },
  {
    value: 'gemini-3-8-flash',
    label: 'Gemini 3.8 Flash',
    provider: 'google',
    icon: 'az-color az-gemini',
    shortcut: '⌘3'
  },
  {
    value: 'claude-opus-4-5',
    label: 'Claude Opus 4.5',
    provider: 'anthropic',
    icon: 'az-color az-claude',
    shortcut: '⌘4'
  },
  {
    value: 'claude-sonnet-4',
    label: 'Claude Sonnet 4',
    provider: 'anthropic',
    icon: 'az-color az-claude',
    shortcut: '⌘5'
  },
  {
    value: 'gpt-5-2',
    label: 'GPT-5.2',
    provider: 'openai',
    icon: 'az-color az-openai',
    shortcut: '⌘6'
  },
  {
    value: 'gpt-5-mini',
    label: 'GPT-5 Mini',
    provider: 'openai',
    icon: 'az-color az-openai',
    shortcut: '⌘7'
  },
  {
    value: 'llama-4-maverick',
    label: 'Llama 4 Maverick',
    provider: 'meta',
    icon: 'az-color az-meta',
    shortcut: '⌘8'
  },
  {
    value: 'auto',
    label: 'Azion Auto',
    provider: 'azion',
    icon: 'az az-azion',
    description: 'AI Gateway router'
  }
]

export const sampleModes: PromptInputMenuOption[] = [
  { value: 'low', label: 'Low' },
  { value: 'medium', label: 'Medium' },
  { value: 'high', label: 'High' },
  { value: 'extra', label: 'Extra' }
]

export const sampleContexts: PromptInputMenuOption[] = [
  { value: 'acme-store', label: 'acme-store', description: 'Storefront and checkout' },
  { value: 'docs-site', label: 'docs-site', description: 'Product documentation' }
]

export const sampleTools: PromptInputMenuOption[] = [
  { value: 'web-search', label: 'Web search', icon: 'az az-globe' },
  { value: 'deep-research', label: 'Deep research', icon: 'az az-lightbulb' },
  { value: 'create-image', label: 'Create image', icon: 'az az-image' }
]

export const sampleAccessModes: PromptInputMenuOption[] = [
  {
    value: 'supervised',
    label: 'Supervised',
    icon: 'az az-lock',
    description: 'Ask before commands and file changes.'
  },
  {
    value: 'edits',
    label: 'Auto-accept edits',
    icon: 'az az-pencil',
    description: 'Auto-approve edits, ask before other actions.'
  },
  {
    value: 'auto',
    label: 'Auto',
    icon: 'az az-shield',
    description: 'Approve routine actions, ask before the rest.'
  },
  {
    value: 'full',
    label: 'Full access',
    icon: 'az az-lock-open',
    description: 'Allow commands and edits without prompts.'
  }
]

export const sampleSpeeds: PromptInputMenuOption[] = [
  { value: 'standard', label: 'Standard' },
  { value: 'fast', label: 'Fast', icon: 'az az-bolt' }
]

const hours = ['00:00', '04:00', '08:00', '12:00', '16:00', '20:00']

export const sampleCacheOverview: GenerativeTree = [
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

export const sampleWafEvents: GenerativeTree = [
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
        key: 'rule',
        props: {
          title: 'Rule set updated',
          actor: 'Jane Doe',
          time: '2026-11-15T10:00:00Z',
          severity: 'info'
        }
      }
    ]
  }
]

const blockedRow = (key: string, ip: string, requests: string, rule: string): GenerativeNode => ({
  component: 'TableRow',
  key,
  children: [
    { component: 'TableCell', key: 'ip', props: { principal: true }, children: [ip] },
    { component: 'TableCell', key: 'requests', props: { align: 'end' }, children: [requests] },
    { component: 'TableCell', key: 'rule', children: [rule] }
  ]
})

export const sampleWafOverview: GenerativeTree = [
  ...sampleWafEvents,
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

export const sampleUnsafeTree = [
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

export const sampleTrafficView: GenerativeTree = [
  {
    component: 'StatTileGroup',
    key: 'traffic',
    props: { ariaLabel: 'Traffic of acme-store, last hour' },
    children: [
      {
        component: 'StatTile',
        key: 'requests',
        props: { label: 'Requests', value: 182400, delta: 4.2, deltaLabel: 'vs last hour' }
      },
      {
        component: 'StatTile',
        key: 'cache',
        props: { label: 'Cache hit ratio', value: 94.2, unit: '%' }
      },
      {
        component: 'StatTile',
        key: 'errors',
        props: { label: 'Error rate', value: 0.3, unit: '%', delta: -0.1, inverse: true }
      }
    ]
  },
  {
    component: 'Button',
    key: 'purge',
    props: { label: 'Purge cache', variant: 'secondary' },
    action: { name: 'purge_cache', args: { domain: 'shop.example.com' } }
  }
]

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

export const sampleEveryComponent: GenerativeTree = [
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

export const sampleMetrics: AiChatMetrics = {
  requests: 182400,
  requestsTrend: [2810, 2960, 3020, 2940, 3110, 3240, 3180, 3050],
  cacheHitRatio: 94.2,
  cacheHitRatioTrend: [93.1, 93.4, 93.8, 93.6, 94.0, 94.1, 94.3, 94.2],
  errorRate: 0.3,
  errorRateTrend: [0.4, 0.3, 0.3, 0.4, 0.3, 0.2, 0.3, 0.3],
  latency: 38,
  latencyTrend: [41, 40, 39, 42, 38, 37, 39, 38]
}

export interface AiChatDiagnosis {
  /** The workload the diagnosis is about. */
  workload: string
  /** The domain the workload answers on. */
  domain: string
  /** The health of the workload. */
  status: string
  /** What explains the status. */
  cause: string
  /** What to do next. */
  nextStep: string
}

export const sampleDiagnosis: AiChatDiagnosis = {
  workload: 'acme-store',
  domain: 'shop.example.com',
  status: 'Healthy',
  cause: 'No errors above the usual rate in the last hour',
  nextStep: 'Keep the current cache settings'
}

export const sampleDiagnosisFields: AiChatStructuredField[] = [
  { key: 'workload', label: 'Workload' },
  { key: 'domain', label: 'Domain' },
  { key: 'status', label: 'Status', type: 'status' },
  { key: 'cause', label: 'Cause' },
  { key: 'nextStep', label: 'Next step' }
]

export const sampleAgentTools: Record<string, AiChatTool> = {
  render_ui: {
    title: 'Drawing the answer'
  },
  purge_cache: {
    title: 'Purging the cache of acme-store',
    question: 'Allow `purge_cache` on acme-store?',
    description:
      'Removes every cached object of acme-store from all edge locations. The next requests go to the origin until the cache fills again.',
    approveLabel: 'Purge'
  },
  get_metrics: {
    title: 'Reading the traffic of shop.example.com'
  },
  deploy_workload: {
    title: 'Deploying storefront to production',
    question: 'Allow `deploy_workload` on production?',
    description:
      'Deploys build `b-4821` of storefront to production. The current version stays available for rollback.',
    approveLabel: 'Deploy'
  }
}

export type AiChatGenerativeActionCheck = (args: Record<string, unknown>) => string | null

export const sampleGenerativeActions: Record<string, AiChatGenerativeActionCheck> = {
  purge_cache: (args) => (args.workload === 'acme-store' ? 'Purge the cache of acme-store' : null)
}

export const sampleGenerativeTools: Record<string, AiChatTool> = {
  render_ui: { title: 'Drawing the answer' }
}

export const sampleGenerativeMessages: AiChatMessage[] = [
  user('g1', 'Show me the cache overview for acme-store', '11:02'),
  {
    id: 'g2',
    role: 'assistant',
    parts: [
      {
        type: 'tool-call',
        id: 'render-cache',
        name: 'render_ui',
        arguments: JSON.stringify({ tree: sampleCacheOverview }),
        input: { tree: sampleCacheOverview },
        state: 'complete',
        output: { drawn: true }
      },
      {
        type: 'text',
        content:
          'The cache of acme-store answers 94.2% of requests. Purge it if new prices do not show yet.'
      }
    ],
    createdAt: at('11:02')
  },
  user('g3', 'Summarize the WAF events this week', '11:04'),
  {
    id: 'g4',
    role: 'assistant',
    parts: [
      {
        type: 'structured-output',
        status: 'complete',
        raw: JSON.stringify({ tree: sampleWafEvents }),
        data: { tree: sampleWafEvents }
      }
    ],
    createdAt: at('11:04')
  }
]
