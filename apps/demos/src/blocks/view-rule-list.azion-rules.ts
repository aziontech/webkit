import type { RuleListPhase, RuleListRule } from './view-rule-list.vue'

/** A rule as the API v6 request rules and response rules endpoints return it. */
export interface AzionRule {
  /** Rule id. */
  id: string | number
  /** Rule name. */
  name: string
  /** Where the rule runs in its phase; lower runs first. */
  order: number
  /** Who changed the rule last. */
  last_editor: string
  /** What the rule does, when the response carries it. */
  description?: string
  /** Whether the rule runs, when the response carries it. */
  active?: boolean
  /** When the rule changed last, as an ISO time, when the response carries it. */
  last_modified?: string
}

/** The two API v6 rule lists of one application or firewall. */
export interface AzionRuleLists {
  /** The request rules. */
  request?: readonly AzionRule[]
  /** The response rules; a firewall has none. */
  response?: readonly AzionRule[]
}

/** The rule ids of each phase in run order, ready to write back as each rule's order. */
export type AzionRuleOrder = Record<RuleListPhase, string[]>

const toRule =
  (phase: RuleListPhase) =>
  (rule: AzionRule): RuleListRule => ({
    id: String(rule.id),
    name: rule.name,
    description: rule.description ?? '',
    phase,
    author: rule.last_editor,
    modified: rule.last_modified ?? '',
    active: rule.active ?? true,
    locked: false
  })

const inOrder = (rules: readonly AzionRule[] = []) =>
  [...rules].sort((first, second) => first.order - second.order)

export const toRuleListRules = (lists: AzionRuleLists): RuleListRule[] => [
  ...inOrder(lists.request).map(toRule('request')),
  ...inOrder(lists.response).map(toRule('response'))
]

export const toAzionRuleOrder = (rules: readonly RuleListRule[]): AzionRuleOrder => ({
  request: rules.filter((rule) => rule.phase === 'request').map((rule) => rule.id),
  response: rules.filter((rule) => rule.phase === 'response').map((rule) => rule.id)
})
