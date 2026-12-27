import type { BehaviorDefinition, RuleBuilderCatalog } from './view-rule-list.rule-builder'
import type { RuleListPhase } from './view-rule-list.vue'

export const RULE_BEHAVIORS: BehaviorDefinition[] = [
  {
    value: 'add-request-cookie',
    label: 'Add Request Cookie',
    phases: ['request'],
    argument: { kind: 'text', field: 'target', placeholder: 'cookie-name=value', label: 'Cookie' }
  },
  {
    value: 'add-request-header',
    label: 'Add Request Header',
    phases: ['request'],
    argument: {
      kind: 'text',
      field: 'target',
      placeholder: 'header-name: value',
      label: 'Header'
    }
  },
  {
    value: 'add-response-cookie',
    label: 'Add Response Cookie',
    phases: ['response'],
    argument: { kind: 'text', field: 'target', placeholder: 'cookie-name=value', label: 'Cookie' }
  },
  {
    value: 'add-response-header',
    label: 'Add Response Header',
    phases: ['response'],
    argument: {
      kind: 'text',
      field: 'target',
      placeholder: 'header-name: value',
      label: 'Header'
    }
  },
  {
    value: 'apply-policy',
    label: 'Apply Policy',
    phases: ['request', 'response'],
    argument: {
      kind: 'select',
      field: 'policyId',
      source: 'policies',
      label: 'Policy',
      placeholder: 'Select a policy'
    }
  },
  {
    value: 'bypass-cache',
    label: 'Bypass Cache',
    phases: ['request'],
    argument: null
  },
  {
    value: 'capture-match-groups',
    label: 'Capture Match Groups',
    phases: ['request', 'response'],
    argument: {
      kind: 'group',
      fields: [
        {
          field: 'capturedArray',
          placeholder: 'Captured array name',
          label: 'Captured array'
        },
        { field: 'subject', placeholder: 'Subject', label: 'Subject' },
        { field: 'regex', placeholder: 'Regex', label: 'Regex' }
      ]
    }
  },
  {
    value: 'deliver',
    label: 'Deliver',
    phases: ['request', 'response'],
    argument: null
  },
  {
    value: 'deny',
    label: 'Deny (403 Forbidden)',
    phases: ['request'],
    argument: null
  },
  {
    value: 'enable-gzip',
    label: 'Enable Gzip',
    phases: ['request', 'response'],
    argument: null
  },
  {
    value: 'filter-request-cookie',
    label: 'Filter Request Cookie',
    phases: ['request'],
    argument: {
      kind: 'text',
      field: 'target',
      placeholder: 'cookie-name or cookie-name=cookie-value',
      label: 'Cookie'
    }
  },
  {
    value: 'filter-request-header',
    label: 'Filter Request Header',
    phases: ['request'],
    argument: { kind: 'text', field: 'target', placeholder: 'header-name', label: 'Header' }
  },
  {
    value: 'filter-response-cookie',
    label: 'Filter Response Cookie',
    phases: ['response'],
    argument: {
      kind: 'text',
      field: 'target',
      placeholder: 'cookie-name or cookie-name=cookie-value',
      label: 'Cookie'
    }
  },
  {
    value: 'filter-response-header',
    label: 'Filter Response Header',
    phases: ['response'],
    argument: { kind: 'text', field: 'target', placeholder: 'header-name', label: 'Header' }
  },
  {
    value: 'forward-cookies',
    label: 'Forward Cookies',
    phases: ['request'],
    argument: null
  },
  {
    value: 'no-content',
    label: 'No Content (204)',
    phases: ['request'],
    argument: null
  },
  {
    value: 'optimize-images',
    label: 'Optimize Images',
    phases: ['request'],
    argument: null
  },
  {
    value: 'redirect-http-to-https',
    label: 'Redirect HTTP to HTTPS',
    phases: ['request'],
    argument: null
  },
  {
    value: 'redirect-301',
    label: 'Redirect To (301 Moved Permanently)',
    phases: ['request', 'response'],
    argument: {
      kind: 'text',
      field: 'target',
      placeholder: 'https://example.com${uri}',
      label: 'Location'
    }
  },
  {
    value: 'redirect-302',
    label: 'Redirect To (302 Found)',
    phases: ['request', 'response'],
    argument: {
      kind: 'text',
      field: 'target',
      placeholder: 'https://example.com${uri}',
      label: 'Location'
    }
  },
  {
    value: 'rewrite-request',
    label: 'Rewrite Request',
    phases: ['request'],
    argument: { kind: 'text', field: 'target', placeholder: 'URL-path', label: 'Path' }
  },
  {
    value: 'route-to-service',
    label: 'Route to Service',
    phases: ['request'],
    argument: {
      kind: 'select',
      field: 'serviceId',
      source: 'services',
      label: 'Service',
      placeholder: 'Select a service'
    }
  },
  {
    value: 'set-cache-policy',
    label: 'Set Cache Policy',
    phases: ['request'],
    argument: {
      kind: 'select',
      field: 'cacheId',
      source: 'cache-settings',
      label: 'Cache policy',
      placeholder: 'Select a cache policy'
    }
  }
]

export const RULE_VARIABLES: string[] = [
  '${arg_}',
  '${args}',
  '${cookie_}',
  '${domain}',
  '${geoip_city}',
  '${geoip_city_continent_code}',
  '${geoip_city_country_code}',
  '${geoip_city_country_name}',
  '${geoip_continent_code}',
  '${geoip_country_code}',
  '${geoip_country_name}',
  '${geoip_region}',
  '${geoip_region_name}',
  '${host}',
  '${http_}',
  '${remote_addr}',
  '${remote_port}',
  '${remote_user}',
  '${request}',
  '${request_body}',
  '${request_method}',
  '${request_uri}',
  '${scheme}',
  '${uri}'
]

export const RULE_PHASE_VARIABLES: Record<RuleListPhase, string[]> = {
  request: ['${server_addr}', '${server_port}'],
  response: [
    '${sent_http_name}',
    '${status}',
    '${tcpinfo_rtt}',
    '${upstream_addr}',
    '${upstream_cookie_}',
    '${upstream_http_}',
    '${upstream_status}'
  ]
}

export const RULE_CATALOG: RuleBuilderCatalog = {
  behaviors: RULE_BEHAVIORS,
  variables: RULE_VARIABLES,
  phaseVariables: RULE_PHASE_VARIABLES,
  policies: [],
  optionSources: { 'cache-settings': [], services: [] }
}
