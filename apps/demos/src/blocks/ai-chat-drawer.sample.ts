import type { PromptInputMenuOption } from '@aziontech/ui/prompt-input'
import type { SourcesItem } from '@aziontech/ui/sources'
import type { SuggestionGroupItem } from '@aziontech/ui/suggestion-group'
import type { AiChatMessage, AiChatTool } from '@aziontech/ui/utils/ai-chat'
import type { GenerativeTree } from '@aziontech/ui/utils/generative'

import type { AiChatDrawerWorkload } from './ai-chat-drawer.chat-drawer-workload'
import type { AiChatStructuredField } from './ai-chat-drawer-ai-chat-structured-fields.vue'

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

const cacheAnswer = [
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

const errorsAnswer = [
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
  assistant('m2', errorsAnswer.slice(0, 120), '14:12', {
    reasoning:
      'The reader asks about errors on storefront. The error rate rose at 14:05; the certificate of the origin expired at the same minute.',
    reasoningSeconds: 2,
    sources: [
      {
        title: 'Troubleshooting 502 responses',
        href: 'https://www.azion.com/en/documentation/',
        description: 'Azion documentation: Observe'
      }
    ]
  })
]

export const sampleInterruptedMessages: AiChatMessage[] = [
  user('m1', 'How do I purge the cache of one URL?', '10:41'),
  assistant('m2', cacheAnswer.slice(0, 104), '10:41', {
    reasoning:
      'The question is about one URL, so a full purge would be too broad. Real-Time Purge by URL is the narrowest option, and the CLI does the same from a terminal.',
    reasoningSeconds: 2,
    sources: [
      {
        title: 'Real-Time Purge',
        href: 'https://www.azion.com/en/documentation/',
        description: 'Azion documentation: Cache'
      },
      {
        title: 'Azion CLI: purge',
        href: 'https://www.azion.com/en/documentation/',
        description: 'Azion documentation: CLI'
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
  ['What is the cache hit ratio today?', '**91%** over the last 24 hours, up from 87% last week.'],
  [
    'Which paths miss the cache most?',
    'The search pages under `/search`, because every query string is a new cache key.'
  ],
  [
    'How do I fix that?',
    'Set *Cache by query string* to **Allowlist** and keep only `q` and `page` [1]. Campaign parameters such as `utm_source` then stop creating new cache keys [3].'
  ]
]

const cacheKeySources: SourcesItem[] = [
  {
    title: 'Cache settings',
    href: 'https://www.azion.com/en/documentation/',
    description: 'Azion documentation: Cache'
  },
  {
    title: 'aziontech/azion',
    href: 'https://github.com/aziontech/azion',
    description: 'Azion CLI on GitHub',
    icon: 'az az-github'
  },
  {
    title: 'HTTP Caching',
    href: 'https://www.w3.org/Protocols/',
    description: 'W3C: HTTP'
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
  { id: 'apply', label: 'Apply the allowlist to storefront' },
  { id: 'ratio', label: 'How much would the hit ratio improve?' }
]

export const sampleSuggestions: SuggestionGroupItem[] = [
  {
    id: 'errors',
    label: 'Why is storefront answering with 502 errors?'
  },
  { id: 'purge', label: 'How do I purge the cache of one URL?' },
  { id: 'domains', label: 'Which domains does storefront answer on?' }
]

export const sampleProviders: PromptInputMenuOption[] = [
  { value: 'azion', label: 'Azion AI', icon: 'az az-azion text-(--primary)' },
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
    icon: 'az az-azion text-(--primary)',
    description: 'AI Gateway router'
  }
]

export const sampleModes: PromptInputMenuOption[] = [
  { value: 'low', label: 'Low' },
  { value: 'medium', label: 'Medium' },
  { value: 'high', label: 'High' }
]

export const sampleContexts: PromptInputMenuOption[] = [
  { value: 'storefront', label: 'storefront', description: 'Workload, Production' },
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

export const sampleToggles: PromptInputMenuOption[] = [
  { value: 'ultracode', label: 'Ultracode', icon: 'az az-sparkles' }
]

export interface SampleWorkloadMetrics {
  requests: number
  errorRate: number
  latency: number
}

export interface SampleDiagnosis {
  cause?: string
  origin?: string
  firstSeen?: string
  fix?: string
}

export const sampleDiagnosisFields: AiChatStructuredField[] = [
  { key: 'cause', label: 'Cause' },
  { key: 'origin', label: 'Origin' },
  { key: 'firstSeen', label: 'First seen' },
  { key: 'fix', label: 'Fix' }
]

export const sampleMetricTools: Record<string, AiChatTool> = {
  get_workload_metrics: { title: 'Read workload metrics' }
}

const metrics: SampleWorkloadMetrics = { requests: 1240, errorRate: 4.2, latency: 312 }

const diagnosis: SampleDiagnosis = {
  cause: 'The TLS certificate of the origin expired',
  origin: 'api.example.com',
  firstSeen: '14:05',
  fix: 'Renew the certificate of api.example.com'
}

export const sampleToolViewMessages: AiChatMessage[] = [
  user('m1', 'Why is storefront answering with 502 errors?', '14:12'),
  {
    id: 'm2',
    role: 'assistant',
    parts: [
      {
        type: 'tool-call',
        id: 'call-metrics',
        name: 'get_workload_metrics',
        arguments: '{"workload":"storefront","window":"1h"}',
        input: { workload: 'storefront', window: '1h' },
        state: 'input-complete'
      },
      {
        type: 'tool-result',
        toolCallId: 'call-metrics',
        content: JSON.stringify(metrics),
        state: 'complete'
      },
      {
        type: 'text',
        content:
          'The error rate rose to 4.2% in the last hour while traffic held steady, so the errors come from the origin, not from load.'
      },
      {
        type: 'structured-output',
        status: 'complete',
        raw: JSON.stringify(diagnosis),
        partial: diagnosis,
        data: diagnosis
      }
    ],
    createdAt: at('14:12')
  }
]

const storefrontErrors: GenerativeTree = [
  {
    component: 'StatTileGroup',
    key: 'health',
    props: { ariaLabel: 'storefront, last hour' },
    children: [
      {
        component: 'StatTile',
        key: 'errors',
        props: { label: 'Error rate', value: 4.2, unit: '%', inverse: true, delta: 3.9 }
      },
      {
        component: 'StatTile',
        key: 'latency',
        props: { label: 'Latency, p95', value: 312, unit: 'ms', inverse: true }
      }
    ]
  },
  {
    component: 'Chart',
    key: 'errors-chart',
    props: {
      ariaLabel: '5xx responses of storefront, last hour',
      labels: ['13:20', '13:30', '13:40', '13:50', '14:00', '14:10'],
      series: [{ id: '5xx', name: '5xx responses', values: [2, 3, 2, 4, 61, 58], color: 'danger' }],
      height: 160
    },
    children: [
      { component: 'ChartAxis', key: 'x', props: { type: 'x' } },
      { component: 'ChartAxis', key: 'y', props: { type: 'y' } },
      { component: 'ChartLine', key: 'line' }
    ]
  },
  {
    component: 'Button',
    key: 'rollback',
    props: { label: 'Roll back to b-4790', variant: 'outline' },
    action: { name: 'rollback_workload', args: { workload: 'storefront', build: 'b-4790' } }
  }
]

const storefrontDiagnosis: GenerativeTree = [
  {
    component: 'KeyValueList',
    key: 'diagnosis',
    props: { ariaLabel: 'Diagnosis of storefront' },
    children: [
      {
        component: 'KeyValueListItem',
        key: 'cause',
        props: { label: 'Cause' },
        children: ['The TLS certificate of the origin expired']
      },
      {
        component: 'KeyValueListItem',
        key: 'origin',
        props: { label: 'Origin' },
        children: ['api.example.com']
      },
      {
        component: 'KeyValueListItem',
        key: 'status',
        props: { label: 'Status' },
        children: [
          { component: 'StatusIndicator', props: { severity: 'danger', label: 'Failing' } }
        ]
      }
    ]
  }
]

export const sampleGenerativeTools: Record<string, AiChatTool> = {
  render_ui: { title: 'Drawing the answer' }
}

export const sampleGenerativeMessages: AiChatMessage[] = [
  user('g1', 'Why is storefront failing?', '14:12'),
  {
    id: 'g2',
    role: 'assistant',
    parts: [
      {
        type: 'tool-call',
        id: 'render-errors',
        name: 'render_ui',
        arguments: JSON.stringify({ tree: storefrontErrors }),
        input: { tree: storefrontErrors },
        state: 'complete',
        output: { drawn: true }
      },
      {
        type: 'text',
        content:
          'The 5xx responses started at 14:00. Rolling back to build b-4790 stops them while you renew the certificate.'
      },
      {
        type: 'structured-output',
        status: 'complete',
        raw: JSON.stringify({ tree: storefrontDiagnosis }),
        data: { tree: storefrontDiagnosis }
      }
    ],
    createdAt: at('14:12')
  }
]

export const sampleWorkload: AiChatDrawerWorkload = {
  name: 'storefront',
  description: 'Workload, Production',
  status: 'Errors above 4%',
  severity: 'danger',
  domains: 'www.example.com, shop.example.com',
  origin: 'api.example.com',
  cacheHitRatio: '91%',
  lastDeployment: 'Today, 13:58',
  region: 'US East (Washington)'
}

export const sampleDrawerProps = {
  suggestions: sampleSuggestions,
  providers: sampleProviders,
  models: sampleModels,
  modes: sampleModes,
  contexts: sampleContexts,
  speeds: sampleSpeeds,
  toggles: sampleToggles,
  accessModes: sampleAccessModes,
  toolOptions: sampleTools,
  workload: sampleWorkload,
  modelKey: 'auto',
  contextKey: 'storefront',
  favoriteKeys: ['gemini-4-neon', 'claude-opus-4-5']
}
