import type { CatalogPolicy, RuleBuilderCatalog, RuleDetails } from './view-rule-list.rule-builder'
import { RULE_CATALOG } from './view-rule-list.rule-catalog-copy'
import type { RuleListRule } from './view-rule-list.vue'

export const sampleApplicationRules: RuleListRule[] = [
  {
    id: 're-default',
    name: 'Default rule',
    description: 'Sends every request to the origin when no other rule matches first.',
    phase: 'request',
    author: 'Maya Chen',
    modified: '2026-08-12T12:00:00Z',
    active: true,
    locked: true
  },
  {
    id: 're-maintenance',
    name: 'Maintenance page',
    description: 'Serves the maintenance page while the maintenance header is set.',
    phase: 'request',
    author: 'Leo Park',
    modified: '2026-10-11T12:00:00Z',
    active: false,
    locked: false
  },
  {
    id: 're-www',
    name: 'Redirect www',
    description: 'Sends the www host to the apex domain.',
    phase: 'request',
    author: 'Emily Clark',
    modified: '2026-10-29T12:00:00Z',
    active: true,
    locked: false
  },
  {
    id: 're-gateway',
    name: 'API gateway',
    description: 'Sends API traffic to the gateway service, through the auth check.',
    phase: 'request',
    author: 'Maya Chen',
    modified: '2026-11-08T12:00:00Z',
    active: true,
    locked: false
  },
  {
    id: 're-docs',
    name: 'Docs rewrite',
    description: 'Rewrites the docs path and caches it as a static asset.',
    phase: 'request',
    author: 'Sam Okafor',
    modified: '2026-10-20T12:00:00Z',
    active: true,
    locked: false
  },
  {
    id: 're-cache-bypass',
    name: 'Cache bypass',
    description: 'Keeps API responses out of the cache.',
    phase: 'response',
    author: 'Leo Park',
    modified: '2026-11-05T12:00:00Z',
    active: true,
    locked: false
  },
  {
    id: 're-security-headers',
    name: 'Security headers',
    description: 'Adds the security header set to successful responses.',
    phase: 'response',
    author: 'Emily Clark',
    modified: '2026-11-01T12:00:00Z',
    active: true,
    locked: false
  },
  {
    id: 're-compress',
    name: 'Compress assets',
    description: 'Compresses script bundles on the way out.',
    phase: 'response',
    author: 'Sam Okafor',
    modified: '2026-09-22T12:00:00Z',
    active: false,
    locked: false
  }
]

export const sampleUnlockedApplicationRules: RuleListRule[] = sampleApplicationRules.filter(
  (rule) => !rule.locked
)

export const sampleFirewallRules: RuleListRule[] = [
  {
    id: 'fw-login',
    name: 'Protect login',
    description: 'Applies the WAF and limits login requests.',
    phase: 'request',
    author: 'Maya Chen',
    modified: '2026-09-11T12:00:00Z',
    active: true,
    locked: false
  },
  {
    id: 'fw-scanners',
    name: 'Block scanners',
    description: 'Closes the connection to clients that name a scanner in their user agent.',
    phase: 'request',
    author: 'Leo Park',
    modified: '2026-10-20T12:00:00Z',
    active: true,
    locked: false
  },
  {
    id: 'fw-bots',
    name: 'Check bots',
    description: 'Runs the bot-check function on every checkout request.',
    phase: 'request',
    author: 'Emily Clark',
    modified: '2026-11-04T12:00:00Z',
    active: true,
    locked: false
  },
  {
    id: 'fw-geo',
    name: 'Restrict countries',
    description: 'Answers 403 to requests from the blocked countries.',
    phase: 'request',
    author: 'Sam Okafor',
    modified: '2026-10-11T12:00:00Z',
    active: false,
    locked: false
  },
  {
    id: 'fw-waf-api',
    name: 'WAF on API',
    description: 'Logs what the API rule set matches on requests to the API path.',
    phase: 'request',
    author: 'Maya Chen',
    modified: '2026-11-09T12:00:00Z',
    active: true,
    locked: false
  }
]

export const samplePolicies: CatalogPolicy[] = [
  { value: '4021884', label: 'auth-check', scope: 'request' },
  { value: '4021885', label: 'rate-limit', scope: 'request' },
  { value: '4021886', label: 'geo-routing', scope: 'request' },
  { value: '4021887', label: 'ab-test-split', scope: 'request' },
  { value: '4021890', label: 'security-headers', scope: 'any' }
]

export const sampleOptionSources = {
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

export const sampleRuleDetails: Partial<Record<string, RuleDetails>> = {
  're-docs': {
    criteria: [
      {
        conditions: [
          { join: null, variable: '${uri}', operator: 'matches', argument: '^/docs/' },
          { join: 'or', variable: '${uri}', operator: 'starts-with', argument: '/documentation/' }
        ]
      },
      {
        conditions: [
          { join: null, variable: '${request_method}', operator: 'is-equal', argument: 'GET' }
        ]
      }
    ],
    behaviors: [
      { type: 'rewrite-request', target: '/documentation${uri}' },
      { type: 'set-cache-policy', cacheId: 'cs-static' }
    ]
  },
  're-www': {
    criteria: [
      {
        conditions: [
          { join: null, variable: '${host}', operator: 'is-equal', argument: 'www.example.com' }
        ]
      }
    ],
    behaviors: [{ type: 'redirect-301', target: 'https://example.com${uri}' }]
  },
  're-cache-bypass': {
    criteria: [
      {
        conditions: [{ join: null, variable: '${uri}', operator: 'starts-with', argument: '/api/' }]
      }
    ],
    behaviors: [{ type: 'add-response-header', target: 'Cache-Control: no-store' }]
  }
}

export const sampleRuleCatalog: RuleBuilderCatalog = {
  ...RULE_CATALOG,
  policies: samplePolicies,
  optionSources: sampleOptionSources
}
