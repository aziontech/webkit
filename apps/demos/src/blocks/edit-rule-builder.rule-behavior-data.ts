import type { RuleBuilderTextKey } from './edit-rule-builder.rule-builder-copy'

export type ArgumentInput = {
  field: string
  placeholderKey: RuleBuilderTextKey
  labelKey: RuleBuilderTextKey
}
export type BehaviorArgument =
  | ({ kind: 'text' } & ArgumentInput)
  | ({ kind: 'select'; field: string; source: string } & Omit<ArgumentInput, 'field'>)
  | { kind: 'group'; fields: ArgumentInput[] }
type BehaviorDefinition = {
  value: string
  labelKey: RuleBuilderTextKey
  phases: string[]
  argument: BehaviorArgument | null
}
export type Condition = {
  join?: 'and' | 'or' | null
  variable: string
  id: string
  operator: string
  argument: string
}
export type RuleBehavior = { type: string; id: string; [field: string]: string }

export const PHASES: {
  value: string
  labelKey: RuleBuilderTextKey
  descriptionKey: RuleBuilderTextKey
}[] = [
  { value: 'request', labelKey: 'phaseRequest', descriptionKey: 'phaseRequestDescription' },
  { value: 'response', labelKey: 'phaseResponse', descriptionKey: 'phaseResponseDescription' }
]
export const OPERATORS: { value: string; labelKey: RuleBuilderTextKey }[] = [
  { value: 'is-equal', labelKey: 'operatorIsEqual' },
  { value: 'is-not-equal', labelKey: 'operatorIsNotEqual' },
  { value: 'starts-with', labelKey: 'operatorStartsWith' },
  { value: 'does-not-start-with', labelKey: 'operatorDoesNotStartWith' },
  { value: 'matches', labelKey: 'operatorMatches' },
  { value: 'does-not-match', labelKey: 'operatorDoesNotMatch' },
  { value: 'exists', labelKey: 'operatorExists' },
  { value: 'does-not-exist', labelKey: 'operatorDoesNotExist' },
  { value: 'is-in-list', labelKey: 'operatorIsInList' },
  { value: 'is-not-in-list', labelKey: 'operatorIsNotInList' }
]
export const LIST_OPERATORS = ['is-in-list', 'is-not-in-list']
export const catalog: BehaviorDefinition[] = [
  {
    value: 'add-request-cookie',
    labelKey: 'behaviorAddRequestCookie',
    phases: ['request'],
    argument: {
      kind: 'text',
      field: 'target',
      placeholderKey: 'placeholderCookie',
      labelKey: 'argumentCookie'
    }
  },
  {
    value: 'add-request-header',
    labelKey: 'behaviorAddRequestHeader',
    phases: ['request'],
    argument: {
      kind: 'text',
      field: 'target',
      placeholderKey: 'placeholderHeader',
      labelKey: 'argumentHeader'
    }
  },
  {
    value: 'add-response-cookie',
    labelKey: 'behaviorAddResponseCookie',
    phases: ['response'],
    argument: {
      kind: 'text',
      field: 'target',
      placeholderKey: 'placeholderCookie',
      labelKey: 'argumentCookie'
    }
  },
  {
    value: 'add-response-header',
    labelKey: 'behaviorAddResponseHeader',
    phases: ['response'],
    argument: {
      kind: 'text',
      field: 'target',
      placeholderKey: 'placeholderHeader',
      labelKey: 'argumentHeader'
    }
  },
  {
    value: 'apply-policy',
    labelKey: 'behaviorApplyPolicy',
    phases: ['request', 'response'],
    argument: {
      kind: 'select',
      field: 'policyId',
      source: 'policies',
      labelKey: 'argumentPolicy',
      placeholderKey: 'placeholderPolicy'
    }
  },
  {
    value: 'bypass-cache',
    labelKey: 'behaviorBypassCache',
    phases: ['request'],
    argument: null
  },
  {
    value: 'capture-match-groups',
    labelKey: 'behaviorCaptureMatchGroups',
    phases: ['request', 'response'],
    argument: {
      kind: 'group',
      fields: [
        {
          field: 'capturedArray',
          placeholderKey: 'placeholderCapturedArray',
          labelKey: 'argumentCapturedArray'
        },
        { field: 'subject', placeholderKey: 'placeholderSubject', labelKey: 'argumentSubject' },
        { field: 'regex', placeholderKey: 'placeholderRegex', labelKey: 'argumentRegex' }
      ]
    }
  },
  {
    value: 'deliver',
    labelKey: 'behaviorDeliver',
    phases: ['request', 'response'],
    argument: null
  },
  {
    value: 'deny',
    labelKey: 'behaviorDeny',
    phases: ['request'],
    argument: null
  },
  {
    value: 'enable-gzip',
    labelKey: 'behaviorEnableGzip',
    phases: ['request', 'response'],
    argument: null
  },
  {
    value: 'filter-request-cookie',
    labelKey: 'behaviorFilterRequestCookie',
    phases: ['request'],
    argument: {
      kind: 'text',
      field: 'target',
      placeholderKey: 'placeholderCookieFilter',
      labelKey: 'argumentCookie'
    }
  },
  {
    value: 'filter-request-header',
    labelKey: 'behaviorFilterRequestHeader',
    phases: ['request'],
    argument: {
      kind: 'text',
      field: 'target',
      placeholderKey: 'placeholderHeaderFilter',
      labelKey: 'argumentHeader'
    }
  },
  {
    value: 'filter-response-cookie',
    labelKey: 'behaviorFilterResponseCookie',
    phases: ['response'],
    argument: {
      kind: 'text',
      field: 'target',
      placeholderKey: 'placeholderCookieFilter',
      labelKey: 'argumentCookie'
    }
  },
  {
    value: 'filter-response-header',
    labelKey: 'behaviorFilterResponseHeader',
    phases: ['response'],
    argument: {
      kind: 'text',
      field: 'target',
      placeholderKey: 'placeholderHeaderFilter',
      labelKey: 'argumentHeader'
    }
  },
  {
    value: 'forward-cookies',
    labelKey: 'behaviorForwardCookies',
    phases: ['request'],
    argument: null
  },
  {
    value: 'no-content',
    labelKey: 'behaviorNoContent',
    phases: ['request'],
    argument: null
  },
  {
    value: 'optimize-images',
    labelKey: 'behaviorOptimizeImages',
    phases: ['request'],
    argument: null
  },
  {
    value: 'redirect-http-to-https',
    labelKey: 'behaviorRedirectHttpToHttps',
    phases: ['request'],
    argument: null
  },
  {
    value: 'redirect-301',
    labelKey: 'behaviorRedirect301',
    phases: ['request', 'response'],
    argument: {
      kind: 'text',
      field: 'target',
      placeholderKey: 'placeholderLocation',
      labelKey: 'argumentLocation'
    }
  },
  {
    value: 'redirect-302',
    labelKey: 'behaviorRedirect302',
    phases: ['request', 'response'],
    argument: {
      kind: 'text',
      field: 'target',
      placeholderKey: 'placeholderLocation',
      labelKey: 'argumentLocation'
    }
  },
  {
    value: 'rewrite-request',
    labelKey: 'behaviorRewriteRequest',
    phases: ['request'],
    argument: {
      kind: 'text',
      field: 'target',
      placeholderKey: 'placeholderPath',
      labelKey: 'argumentPath'
    }
  },
  {
    value: 'route-to-service',
    labelKey: 'behaviorRouteToService',
    phases: ['request'],
    argument: {
      kind: 'select',
      field: 'serviceId',
      source: 'services',
      labelKey: 'argumentService',
      placeholderKey: 'placeholderService'
    }
  },
  {
    value: 'set-cache-policy',
    labelKey: 'behaviorSetCachePolicy',
    phases: ['request'],
    argument: {
      kind: 'select',
      field: 'cacheId',
      source: 'cache-settings',
      labelKey: 'argumentCachePolicy',
      placeholderKey: 'placeholderCachePolicy'
    }
  }
]
export const variables = [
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
export const phaseVariables: Record<string, string[]> = {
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
