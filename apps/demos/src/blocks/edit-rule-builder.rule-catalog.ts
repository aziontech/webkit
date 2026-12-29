import type { SelectOptionItem } from '@aziontech/ui/select'

import {
  type ArgumentInput,
  type BehaviorArgument,
  catalog,
  LIST_OPERATORS,
  OPERATORS,
  PHASES,
  phaseVariables,
  variables
} from './edit-rule-builder.rule-behavior-data'
import type { RuleBuilderCopy } from './edit-rule-builder.rule-builder-copy'
import type {
  RuleBuilderBehavior,
  RuleBuilderBehaviorDefinition,
  RuleBuilderBehaviorField,
  RuleBuilderPhase,
  RuleBuilderSources,
  RuleBuilderVariable
} from './edit-rule-builder.vue'

export const phaseOptions = (copy: RuleBuilderCopy): RuleBuilderPhase[] =>
  PHASES.map(({ value, labelKey, descriptionKey }) => ({
    value,
    label: copy[labelKey],
    description: copy[descriptionKey]
  }))
const operatorOptions = (copy: RuleBuilderCopy): SelectOptionItem[] =>
  OPERATORS.map(({ value, labelKey }) => ({ value, label: copy[labelKey] }))
export const operatorLabel = (copy: RuleBuilderCopy, value: string) => {
  const operator = OPERATORS.find((o) => o.value === value)
  return operator ? copy[operator.labelKey] : ''
}
export const takesArgument = (operator: string) =>
  operator !== 'exists' && operator !== 'does-not-exist'
export const takesNetworkList = (operator: string) => LIST_OPERATORS.includes(operator)
const ENDS = ['deliver', 'deny', 'no-content', 'redirect-301', 'redirect-302']

const fieldsFrom = (
  copy: RuleBuilderCopy,
  argument: BehaviorArgument | null
): RuleBuilderBehaviorField[] => {
  if (!argument) return []
  const parts: (ArgumentInput & { source?: string })[] =
    argument.kind === 'group' ? argument.fields : [argument]
  return parts.map((part) => ({
    field: part.field,
    label: copy[part.labelKey],
    placeholder: copy[part.placeholderKey],
    source: part.source
  }))
}

const applicationBehaviors = (copy: RuleBuilderCopy): RuleBuilderBehaviorDefinition[] =>
  catalog.map(({ value, labelKey, phases, argument }) => ({
    value,
    label: copy[labelKey],
    phases,
    ends: ENDS.includes(value),
    fields: fieldsFrom(copy, argument)
  }))

export const behaviorArgumentNote = (copy: RuleBuilderCopy, source: string, phase: string) =>
  source === 'policies' && phase === 'response' ? copy.responsePoliciesNote : ''

const criteriaCatalog = (read: () => RuleBuilderSources, copy: () => RuleBuilderCopy) => {
  const variablesFor = (phase: string) =>
    [
      ...(read().variables ?? variables),
      ...((read().phaseVariables ?? phaseVariables)[phase] ?? [])
    ]
      .map((variable) => ({ value: typeof variable === 'string' ? variable : variable.value }))
      .sort((a, b) => a.value.localeCompare(b.value))
  const networkListOptions = () => read().networkLists ?? []

  const variableOf = (value: string): RuleBuilderVariable | undefined =>
    (read().variables ?? []).find(
      (variable): variable is RuleBuilderVariable =>
        typeof variable !== 'string' && variable.value === value
    )
  const operatorsFor = (variable: string) => {
    const taken = variableOf(variable)?.operators
    return operatorOptions(copy()).filter(({ value }) => !taken || taken.includes(value))
  }
  const argumentOptions = (variable: string, operator: string) => {
    if (takesNetworkList(operator)) return networkListOptions()
    return takesArgument(operator) ? variableOf(variable)?.options : undefined
  }
  return { variablesFor, operatorsFor, argumentOptions }
}

const behaviorCatalog = (read: () => RuleBuilderSources, copy: () => RuleBuilderCopy) => {
  const offers = (source: string) =>
    source === 'policies' ? Boolean(read().policies) : Boolean(read().options?.[source])
  const behaviorOptions = (source: string, phase: string): SelectOptionItem[] => {
    if (source === 'policies') {
      return (read().policies ?? [])
        .filter((policy) => phase !== 'response' || policy.scope === 'any')
        .map(({ value, label }) => ({ value, label }))
    }
    return read().options?.[source] ?? []
  }
  const behaviors = () => read().behaviors ?? applicationBehaviors(copy())
  const behaviorOf = (value: string) => behaviors().find((behavior) => behavior.value === value)
  const behaviorsFor = (phase: string) =>
    behaviors().filter(({ phases }) => !phases || phases.includes(phase))
  const allowedIn = (value: string, phase: string) =>
    behaviorsFor(phase).some((behavior) => behavior.value === value)
  const isShown = ({ when }: RuleBuilderBehaviorField, behavior: RuleBuilderBehavior) =>
    !when || behavior[when.field] === when.value
  const fieldsOf = (behavior: RuleBuilderBehavior) =>
    (behaviorOf(behavior.type)?.fields ?? []).filter((field) => isShown(field, behavior))
  const hiddenFieldsOf = (behavior: RuleBuilderBehavior) =>
    (behaviorOf(behavior.type)?.fields ?? [])
      .filter((field) => !isShown(field, behavior))
      .map(({ field }) => field)
  const fieldOptions = (field: RuleBuilderBehaviorField, phase: string) =>
    field.source ? behaviorOptions(field.source, phase) : field.options
  const startOf = (type: string): RuleBuilderBehavior => ({
    type,
    ...Object.fromEntries(
      (behaviorOf(type)?.fields ?? [])
        .filter(({ initial }) => initial !== undefined)
        .map(({ field, initial }) => [field, initial ?? ''])
    )
  })
  const firstBehavior = (phase: string) => {
    const offered = behaviorsFor(phase)
    const first = offered.find(({ value }) => value === 'deliver') ?? offered[0]
    return startOf(first?.value ?? '')
  }
  const labelOf = (value: string) => behaviorOf(value)?.label ?? value
  const endsRule = (value: string | undefined) => Boolean(value && behaviorOf(value)?.ends)

  return {
    offers,
    behaviorOptions,
    behaviorsFor,
    allowedIn,
    fieldsOf,
    hiddenFieldsOf,
    fieldOptions,
    startOf,
    firstBehavior,
    labelOf,
    endsRule
  }
}

export const createCatalog = (read: () => RuleBuilderSources, copy: () => RuleBuilderCopy) => ({
  ...criteriaCatalog(read, copy),
  ...behaviorCatalog(read, copy)
})

export type RuleCatalog = ReturnType<typeof createCatalog>
