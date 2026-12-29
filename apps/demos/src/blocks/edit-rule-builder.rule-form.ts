import type { Condition, RuleBehavior } from './edit-rule-builder.rule-behavior-data'
import type { RuleBuilderCopy } from './edit-rule-builder.rule-builder-copy'
import { type RuleCatalog, takesArgument, takesNetworkList } from './edit-rule-builder.rule-catalog'
import type { RuleBuilderBehaviorField, RuleBuilderRule } from './edit-rule-builder.vue'

export type RuleForm = {
  name: string
  description: string
  phase: string
  criteria: Condition[][]
  behaviors: RuleBehavior[]
  active: boolean
}

export const criteriaColumns = (copy: RuleBuilderCopy) => [
  { key: 'variable', label: copy.variableColumn, required: true },
  { key: 'operator', label: copy.operatorColumn },
  { key: 'argument', label: copy.argumentColumn }
]

export const behaviorColumns = (copy: RuleBuilderCopy) => [
  { key: 'type', label: copy.behaviorColumn, required: true },
  { key: 'argument', label: copy.argumentColumn }
]

export const createIds = (catalog: RuleCatalog) => {
  let nextId = 0
  const uid = () => String((nextId += 1))
  const newCondition = (): Condition => ({
    join: null,
    variable: '',
    id: uid(),
    operator: 'is-equal',
    argument: ''
  })
  const newBehavior = (phase: string): RuleBehavior => ({
    ...catalog.firstBehavior(phase),
    id: uid()
  })
  const blankForm = (phase: string): RuleForm => ({
    name: '',
    description: '',
    phase,
    criteria: [[newCondition()]],
    behaviors: [newBehavior(phase)],
    active: true
  })
  const formFor = (seed: RuleBuilderRule | null, phase: string): RuleForm =>
    !seed
      ? blankForm(phase)
      : {
          name: seed.name,
          description: seed.description,
          phase: seed.phase,
          criteria: seed.criteria.map((group) =>
            group.map((condition, index) => ({
              ...condition,
              join: index ? (condition.join ?? 'and') : null,
              id: uid()
            }))
          ),
          behaviors: seed.behaviors.map((behavior) => ({ ...behavior, id: uid() })),
          active: seed.active
        }
  return { newCondition, newBehavior, blankForm, formFor }
}

export const keepInPhase = (
  form: RuleForm,
  phase: string,
  catalog: RuleCatalog,
  newBehavior: (phase: string) => RuleBehavior
) => {
  form.behaviors.forEach((behavior, index) => {
    if (!catalog.allowedIn(behavior.type, phase)) {
      form.behaviors[index] = { ...newBehavior(phase), id: behavior.id }
      return
    }
    catalog.fieldsOf(behavior).forEach(({ field, source }) => {
      if (!source || !catalog.offers(source)) return
      const stillOffered = catalog
        .behaviorOptions(source, phase)
        .some((option) => option.value === behavior[field])
      if (!stillOffered) behavior[field] = ''
    })
  })
}

export const valuesOf = (form: RuleForm, catalog: RuleCatalog): RuleBuilderRule => ({
  name: form.name.trim(),
  description: form.description.trim(),
  phase: form.phase,
  criteria: form.criteria.map((group) =>
    group.map(({ join, variable, operator, argument }, index) => ({
      join: index ? (join ?? 'and') : null,
      variable,
      operator,
      argument: takesArgument(operator) ? argument : ''
    }))
  ),
  behaviors: form.behaviors.map(({ id: _id, ...behavior }) => {
    const hidden = catalog.hiddenFieldsOf(behavior)
    return Object.fromEntries(
      Object.entries(behavior).filter(([field]) => !hidden.includes(field))
    ) as typeof behavior
  }),
  active: form.active
})

export const fieldInvalid = (field: RuleBuilderBehaviorField, value: string | undefined) => {
  const text = String(value ?? '').trim()
  if (!text) return !field.optional
  if (!field.range) return false
  const [min, max] = field.range
  return !/^\d+$/.test(text) || Number(text) < min || Number(text) > max
}

const argumentKind = (operator: string) => {
  if (!takesArgument(operator)) return 'none'
  return takesNetworkList(operator) ? 'network-list' : 'text'
}

export const clearsArgument = (from: string, to: string) => argumentKind(from) !== argumentKind(to)

const choiceMissing = (condition: Condition, catalog: RuleCatalog) =>
  Boolean(catalog.argumentOptions(condition.variable, condition.operator)) &&
  !condition.argument.trim()

const conditionFilled = (condition: Condition, catalog: RuleCatalog) =>
  Boolean(condition.variable.trim()) && !choiceMissing(condition, catalog)

export const isValid = (form: RuleForm, catalog: RuleCatalog) =>
  Boolean(form.name.trim()) &&
  form.criteria.every((group) => group.every((condition) => conditionFilled(condition, catalog))) &&
  form.behaviors.length > 0 &&
  form.behaviors.every((behavior) =>
    catalog.fieldsOf(behavior).every((field) => !fieldInvalid(field, behavior[field.field]))
  )

const choiceError = (condition: Condition, copy: RuleBuilderCopy) =>
  takesNetworkList(condition.operator) ? copy.networkListRequired : copy.valueRequired

export const criteriaErrorsOf = (form: RuleForm, copy: RuleBuilderCopy, catalog: RuleCatalog) =>
  form.criteria.map((group) =>
    group.map((condition) => ({
      ...(condition.variable.trim() ? {} : { variable: copy.variableRequired }),
      ...(choiceMissing(condition, catalog) ? { argument: choiceError(condition, copy) } : {})
    }))
  )
