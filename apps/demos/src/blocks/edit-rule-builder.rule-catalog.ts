import type { SelectOptionItem } from '@aziontech/ui/select'

import {
  catalog,
  LIST_OPERATORS,
  OPERATORS,
  PHASES,
  phaseVariables,
  variables
} from './edit-rule-builder.rule-behavior-data'
import type { RuleBuilderCopy, RuleBuilderTextKey } from './edit-rule-builder.rule-builder-copy'
import { sampleNetworkLists, samplePolicies, sampleSources } from './edit-rule-builder.sample'
import type { RuleBuilderPhase, RuleBuilderSources } from './edit-rule-builder.vue'

const byValue = Object.fromEntries(catalog.map((behavior) => [behavior.value, behavior]))

export const phaseOptions = (copy: RuleBuilderCopy): RuleBuilderPhase[] =>
  PHASES.map(({ value, labelKey, descriptionKey }) => ({
    value,
    label: copy[labelKey],
    description: copy[descriptionKey]
  }))
export const operatorOptions = (copy: RuleBuilderCopy): SelectOptionItem[] =>
  OPERATORS.map(({ value, labelKey }) => ({ value, label: copy[labelKey] }))
export const operatorLabel = (copy: RuleBuilderCopy, value: string) => {
  const operator = OPERATORS.find((o) => o.value === value)
  return operator ? copy[operator.labelKey] : ''
}
export const takesArgument = (operator: string) =>
  operator !== 'exists' && operator !== 'does-not-exist'
export const takesNetworkList = (operator: string) => LIST_OPERATORS.includes(operator)
export const behaviorLabel = (copy: RuleBuilderCopy, value: string) => {
  const behavior = byValue[value]
  return behavior ? copy[behavior.labelKey] : ''
}
export const behaviorArgument = (value: string) => byValue[value]?.argument ?? null
export const behaviorArgumentText = (copy: RuleBuilderCopy, value: string) => {
  const argument = behaviorArgument(value)
  if (!argument) return null
  if (argument.kind === 'select') {
    return {
      kind: argument.kind,
      field: argument.field,
      source: argument.source,
      label: copy[argument.labelKey],
      placeholder: copy[argument.placeholderKey]
    }
  }
  const resolve = (part: {
    field: string
    placeholderKey: RuleBuilderTextKey
    labelKey: RuleBuilderTextKey
  }) => ({ field: part.field, label: copy[part.labelKey], placeholder: copy[part.placeholderKey] })
  if (argument.kind === 'group')
    return { kind: argument.kind, fields: argument.fields.map(resolve) }
  return { kind: argument.kind, ...resolve(argument) }
}
export const behaviorsFor = (copy: RuleBuilderCopy, phase: string) =>
  catalog
    .filter((behavior) => behavior.phases.includes(phase))
    .map(({ value, labelKey }) => ({ value, label: copy[labelKey] }))
export const behaviorAllowedIn = (value: string, phase: string) =>
  Boolean(byValue[value]?.phases.includes(phase))
export const isTerminalBehavior = (value: string | undefined) =>
  ['deliver', 'deny', 'no-content', 'redirect-301', 'redirect-302'].includes(value ?? '')
export const behaviorArgumentNote = (copy: RuleBuilderCopy, source: string, phase: string) =>
  source === 'policies' && phase === 'response' ? copy.responsePoliciesNote : ''
export type RuleCatalog = ReturnType<typeof createCatalog>

export const createCatalog = (read: () => RuleBuilderSources) => {
  const behaviorOptions = (source: string, phase: string): SelectOptionItem[] => {
    if (source === 'policies') {
      return (read().policies ?? samplePolicies)
        .filter((policy) => phase !== 'response' || policy.scope === 'any')
        .map(({ value, label }) => ({ value, label }))
    }
    return read().options?.[source] ?? sampleSources[source] ?? []
  }
  const variablesFor = (phase: string) =>
    [
      ...(read().variables ?? variables),
      ...((read().phaseVariables ?? phaseVariables)[phase] ?? [])
    ]
      .sort((a, b) => a.localeCompare(b))
      .map((value) => ({ value }))
  const networkListOptions = () => read().networkLists ?? sampleNetworkLists
  return { behaviorOptions, variablesFor, networkListOptions }
}
