import { ref } from 'vue'

import { sampleFirewallRule } from '../blocks/edit-rule-builder.sample'
import type { RuleBuilderRule } from '../blocks/edit-rule-builder.vue'
import { sampleFirewallRules } from '../blocks/view-rule-list.sample'
import type { RuleListRule } from '../blocks/view-rule-list.vue'
import { account } from './store'

type RuleBody = Pick<RuleBuilderRule, 'criteria' | 'behaviors'>

export const firewallRules = ref<RuleListRule[]>(sampleFirewallRules.map((rule) => ({ ...rule })))

const when = (variable: string, operator: string, argument: string): RuleBody['criteria'] => [
  [{ join: null, variable, operator, argument }]
]

const bodies = new Map<string, RuleBody>([
  ['fw-login', { criteria: sampleFirewallRule.criteria, behaviors: sampleFirewallRule.behaviors }],
  [
    'fw-scanners',
    {
      criteria: when('${header_user_agent}', 'matches', 'sqlmap|nikto|masscan'),
      behaviors: [{ type: 'drop' }]
    }
  ],
  [
    'fw-bots',
    {
      criteria: when('${request_uri}', 'starts-with', '/checkout'),
      behaviors: [{ type: 'run-function', functionInstanceId: '6601' }]
    }
  ],
  ['fw-geo', { criteria: when('${network}', 'is-in-list', '3302'), behaviors: [{ type: 'deny' }] }],
  [
    'fw-waf-api',
    {
      criteria: when('${request_uri}', 'starts-with', '/api/'),
      behaviors: [{ type: 'set-waf', wafId: '5502', mode: 'logging' }]
    }
  ]
])

let createdCount = 0

export function firewallRuleForm(rule: RuleListRule): RuleBuilderRule {
  const body = bodies.get(rule.id) ?? { criteria: [], behaviors: [] }
  return {
    name: rule.name,
    description: rule.description,
    phase: '',
    active: rule.active,
    ...body
  }
}

export function saveFirewallRule(id: string | undefined, values: RuleBuilderRule) {
  const facts = {
    name: values.name,
    description: values.description,
    active: values.active,
    author: account.name,
    modified: new Date()
  }
  const body = { criteria: values.criteria, behaviors: values.behaviors }
  if (id) {
    bodies.set(id, body)
    firewallRules.value = firewallRules.value.map((rule) =>
      rule.id === id ? { ...rule, ...facts } : rule
    )
    return
  }
  createdCount += 1
  const created: RuleListRule = {
    ...facts,
    id: `fw-new-${createdCount}`,
    phase: 'request',
    locked: false
  }
  bodies.set(created.id, body)
  firewallRules.value = [...firewallRules.value, created]
}

export function deleteFirewallRule(id: string) {
  firewallRules.value = firewallRules.value.filter((rule) => rule.id !== id)
  bodies.delete(id)
}

export function commitFirewallRules(rules: RuleListRule[]) {
  firewallRules.value = rules
}
