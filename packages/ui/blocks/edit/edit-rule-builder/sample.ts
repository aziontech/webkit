import type { SelectOptionItem } from '@aziontech/ui/select'

import type {
  RuleBuilderPhase,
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
    ]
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

export const sampleFirewallPhases: RuleBuilderPhase[] = [
  {
    value: 'request',
    label: 'Firewall',
    description: 'Runs on every request, before the application answers it.'
  }
]

export const sampleFirewallRule: RuleBuilderRule = {
  name: 'Block countries',
  description: 'Refuses requests from the blocked countries list.',
  phase: 'request',
  criteria: [
    [{ join: null, variable: '${remote_addr}', operator: 'is-in-list', argument: '3302' }]
  ],
  behaviors: [{ type: 'deny' }],
  active: true
}
