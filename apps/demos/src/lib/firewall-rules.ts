import { sampleFirewallRules } from '../blocks/view-rule-list.sample'
import { useRuleEditing } from '../blocks/view-rule-list.use-rule-editing'

export const firewallRules = useRuleEditing(undefined, sampleFirewallRules)
