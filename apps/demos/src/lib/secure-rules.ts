import { ref } from 'vue'

import type { RuleBuilderRule } from '../blocks/edit-rule-builder.vue'
import { sampleApplicationRules } from '../blocks/view-rule-list.sample'
import type { RuleListPhase, RuleListRule } from '../blocks/view-rule-list.vue'
import { account } from './store'

type RuleBody = Pick<RuleBuilderRule, 'criteria' | 'behaviors'>

export const secureRules = ref<RuleListRule[]>(sampleApplicationRules.map((rule) => ({ ...rule })))

const when = (variable: string, operator: string, argument = ''): RuleBody['criteria'] => [
  [{ join: null, variable, operator, argument }]
]

const bodies = new Map<string, RuleBody>([
  [
    're-default',
    {
      criteria: when('${uri}', 'starts-with', '/'),
      behaviors: [{ type: 'route-to-service', serviceId: '7710021' }]
    }
  ],
  [
    're-maintenance',
    {
      criteria: when('${http_x_maintenance}', 'exists'),
      behaviors: [{ type: 'rewrite-request', target: '/maintenance.html' }]
    }
  ],
  [
    're-www',
    {
      criteria: when('${host}', 'is-equal', 'www.example.com'),
      behaviors: [{ type: 'redirect-301', target: 'https://example.com${uri}' }]
    }
  ],
  [
    're-gateway',
    {
      criteria: when('${uri}', 'starts-with', '/api/'),
      behaviors: [
        { type: 'apply-policy', policyId: '4021884' },
        { type: 'route-to-service', serviceId: '7710021' }
      ]
    }
  ],
  [
    're-docs',
    {
      criteria: [
        [
          { join: null, variable: '${uri}', operator: 'matches', argument: '^/docs/' },
          { join: 'or', variable: '${uri}', operator: 'starts-with', argument: '/documentation/' }
        ],
        ...when('${request_method}', 'is-equal', 'GET')
      ],
      behaviors: [
        { type: 'rewrite-request', target: '/documentation${uri}' },
        { type: 'set-cache-policy', cacheId: 'cs-static' }
      ]
    }
  ],
  [
    're-cache-bypass',
    {
      criteria: when('${uri}', 'starts-with', '/api/'),
      behaviors: [{ type: 'add-response-header', target: 'Cache-Control: no-store' }]
    }
  ],
  [
    're-security-headers',
    {
      criteria: when('${status}', 'is-equal', '200'),
      behaviors: [{ type: 'apply-policy', policyId: '4021890' }]
    }
  ],
  [
    're-compress',
    {
      criteria: when('${uri}', 'matches', '\\.js$'),
      behaviors: [{ type: 'enable-gzip' }]
    }
  ]
])

let createdCount = 0

const phaseOf = (value: string): RuleListPhase => (value === 'response' ? 'response' : 'request')

export function findSecureRule(id: unknown): RuleListRule | undefined {
  return secureRules.value.find((rule) => rule.id === String(id))
}

export function secureRuleForm(id: unknown): RuleBuilderRule | null {
  const rule = findSecureRule(id)
  const body = rule && bodies.get(rule.id)
  if (!rule || !body) return null
  return {
    name: rule.name,
    description: rule.description,
    phase: rule.phase,
    active: rule.active,
    ...body
  }
}

export function saveSecureRule(id: string | undefined, values: RuleBuilderRule) {
  const saved = findSecureRule(id)
  const facts = {
    name: values.name,
    description: values.description,
    active: values.active,
    author: account.name,
    modified: new Date()
  }
  const body = { criteria: values.criteria, behaviors: values.behaviors }
  if (saved) {
    bodies.set(saved.id, body)
    secureRules.value = secureRules.value.map((rule) =>
      rule.id === saved.id ? { ...rule, ...facts } : rule
    )
    return
  }
  createdCount += 1
  const created: RuleListRule = {
    ...facts,
    id: `re-new-${createdCount}`,
    phase: phaseOf(values.phase),
    locked: false
  }
  bodies.set(created.id, body)
  secureRules.value = [...secureRules.value, created]
}

export function deleteSecureRule(id: string) {
  secureRules.value = secureRules.value.filter((rule) => rule.id !== id)
  bodies.delete(id)
}

export function commitSecureRules(rules: RuleListRule[]) {
  secureRules.value = rules
}
