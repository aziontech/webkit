import type { SelectOptionItem } from '@aziontech/ui/select'

import type {
  RuleBuilderPolicy,
  RuleBuilderRule,
  RuleBuilderSources
} from './edit-rule-builder.vue'

export const sampleRule: RuleBuilderRule = {
  name: 'Docs rewrite',
  description: 'Rewrites the docs path and caches it as a static asset.',
  phase: 'request',
  criteria: [
    [
      { join: null, variable: '${uri}', operator: 'matches', argument: '^/docs/' },
      { join: 'or', variable: '${uri}', operator: 'starts-with', argument: '/documentation/' }
    ],
    [{ join: null, variable: '${request_method}', operator: 'is-equal', argument: 'GET' }]
  ],
  behaviors: [
    { type: 'rewrite-request', target: '/documentation${uri}' },
    { type: 'set-cache-policy', cacheId: 'cs-static' }
  ],
  active: true
}

const samplePolicies: RuleBuilderPolicy[] = [
  { value: '4021884', label: 'auth-check', scope: 'request' },
  { value: '4021885', label: 'rate-limit', scope: 'request' },
  { value: '4021886', label: 'geo-routing', scope: 'request' },
  { value: '4021887', label: 'ab-test-split', scope: 'request' },
  { value: '4021890', label: 'security-headers', scope: 'any' }
]

const sampleNetworkLists: SelectOptionItem[] = [
  { value: '3301', label: 'office-ips' },
  { value: '3302', label: 'blocked-countries' },
  { value: '3303', label: 'partner-asns' }
]

const sampleOptions: Record<string, SelectOptionItem[]> = {
  'cache-settings': [
    { value: 'cs-default', label: 'Default Cache' },
    { value: 'cs-static', label: 'Static Assets' }
  ],
  services: [
    { value: '7710021', label: 'api-primary' },
    { value: '7710022', label: 'static-assets' },
    { value: '7710023', label: 'api-failover' },
    { value: '7710024', label: 'uploads' },
    { value: '7710025', label: 'live-events' },
    { value: '7710026', label: 'legacy-cms' },
    { value: '7710027', label: 'docs-static' }
  ]
}

export const sampleRuleSources: RuleBuilderSources = {
  options: sampleOptions,
  policies: samplePolicies,
  networkLists: sampleNetworkLists
}

export const sampleFirewallSources: RuleBuilderSources = {
  networkLists: sampleNetworkLists,
  options: {
    wafs: [
      { value: '5501', label: 'default-waf' },
      { value: '5502', label: 'api-waf' }
    ],
    'function-instances': [{ value: '6601', label: 'bot-check' }]
  }
}

export const sampleFirewallRule: RuleBuilderRule = {
  name: 'Protect login',
  description: 'Applies the WAF and limits login requests.',
  phase: '',
  criteria: [
    [
      { join: null, variable: '${network}', operator: 'is-in-list', argument: '3302' },
      { join: 'and', variable: '${request_uri}', operator: 'starts-with', argument: '/login' }
    ]
  ],
  behaviors: [
    { type: 'set-waf', wafId: '5501', mode: 'blocking' },
    {
      type: 'set-rate-limit',
      period: 'minute',
      limitBy: 'client_ip',
      averageRateLimit: '30'
    }
  ],
  active: true
}
