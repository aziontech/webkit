import type { RuleBuilderSources } from '../edit-rule-builder.vue'

const REGEX = ['matches', 'does-not-match']
const EQUAL = ['is-equal', 'is-not-equal']
const EXISTS = ['exists', 'does-not-exist']
const STARTS = ['starts-with', 'does-not-start-with']
const HEADERS = [
  '${header_accept}',
  '${header_accept_encoding}',
  '${header_accept_language}',
  '${header_cookie}',
  '${header_origin}',
  '${header_referer}',
  '${header_user_agent}'
]

export const FIREWALL_RULE_SOURCES: Required<
  Pick<RuleBuilderSources, 'behaviors' | 'variables' | 'phaseVariables'>
> = {
  phaseVariables: {},
  variables: [
    ...HEADERS.map((value) => ({ value, operators: REGEX })),
    { value: '${host}', operators: [...EQUAL, ...REGEX] },
    { value: '${network}', operators: ['is-in-list', 'is-not-in-list'] },
    { value: '${request_args}', operators: [...EQUAL, ...REGEX, ...EXISTS] },
    { value: '${request_method}', operators: EQUAL },
    { value: '${request_uri}', operators: [...EQUAL, ...STARTS, ...REGEX] },
    { value: '${scheme}', operators: EQUAL },
    {
      value: '${ssl_verification_status}',
      operators: EQUAL,
      options: [
        { value: 'SUCCESS', label: 'Success' },
        { value: 'CERTIFICATE_VERIFICATION_ERROR', label: 'Certificate Verification Error' },
        { value: 'MISSING_CLIENT_CERTIFICATE', label: 'Missing Client Certificate' }
      ]
    },
    {
      value: '${client_certificate_validation}',
      operators: EQUAL,
      options: [{ value: 'true', label: 'Valid' }]
    }
  ],
  behaviors: [
    { value: 'deny', label: 'Deny (403 Forbidden)', ends: true },
    { value: 'drop', label: 'Drop (Close Without Response)', ends: true },
    {
      value: 'set-rate-limit',
      label: 'Set Rate Limit',
      ends: true,
      fields: [
        {
          field: 'period',
          label: 'Rate limit type',
          initial: 'second',
          options: [
            { value: 'second', label: 'Requests per second' },
            { value: 'minute', label: 'Requests per minute' }
          ]
        },
        {
          field: 'limitBy',
          label: 'Limit by',
          initial: 'client_ip',
          options: [
            { value: 'client_ip', label: 'Client IP address' },
            { value: 'global', label: 'All requests' }
          ]
        },
        { field: 'averageRateLimit', label: 'Average rate limit', range: [1, 31536000] },
        {
          field: 'maximumBurstSize',
          label: 'Maximum burst size',
          range: [1, 31536000],
          when: { field: 'period', value: 'second' }
        }
      ]
    },
    {
      value: 'set-waf',
      label: 'Set WAF',
      fields: [
        { field: 'wafId', label: 'WAF rule set', placeholder: 'Select a WAF', source: 'wafs' },
        {
          field: 'mode',
          label: 'Mode',
          initial: 'logging',
          options: [
            { value: 'logging', label: 'Logging' },
            { value: 'blocking', label: 'Blocking' }
          ]
        }
      ]
    },
    {
      value: 'run-function',
      label: 'Run Function',
      fields: [
        {
          field: 'functionInstanceId',
          label: 'Function instance',
          placeholder: 'Select a function instance',
          source: 'function-instances'
        }
      ]
    },
    {
      value: 'set-custom-response',
      label: 'Set Custom Response',
      ends: true,
      fields: [
        {
          field: 'statusCode',
          label: 'Status code',
          placeholder: '200 to 499',
          range: [200, 499]
        },
        {
          field: 'contentType',
          label: 'Content type',
          placeholder: 'text/html',
          optional: true
        },
        { field: 'contentBody', label: 'Content body', optional: true }
      ]
    }
  ]
}
