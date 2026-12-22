import type { Condition, RuleBehavior } from './edit-rule-builder.rule-behavior-data'
import type { RuleBuilderCopy } from './edit-rule-builder.rule-builder-copy'
import { behaviorArgument, takesArgument, takesNetworkList } from './edit-rule-builder.rule-catalog'
import type { RuleBuilderRule } from './edit-rule-builder.vue'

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

export const createIds = () => {
  let nextId = 0
  const uid = () => String((nextId += 1))
  const newCondition = (): Condition => ({
    join: null,
    variable: '',
    id: uid(),
    operator: 'is-equal',
    argument: ''
  })
  const newBehavior = (): RuleBehavior => ({ type: 'deliver', id: uid() })
  const blankForm = (phase: string): RuleForm => ({
    name: '',
    description: '',
    phase,
    criteria: [[newCondition()]],
    behaviors: [newBehavior()],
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

export const valuesOf = (form: RuleForm): RuleBuilderRule => ({
  name: form.name.trim(),
  description: form.description,
  phase: form.phase,
  criteria: form.criteria.map((group) =>
    group.map(({ join, variable, operator, argument }, index) => ({
      join: index ? (join ?? 'and') : null,
      variable,
      operator,
      argument: takesArgument(operator) ? argument : ''
    }))
  ),
  behaviors: form.behaviors.map(({ id: _id, ...behavior }) => behavior),
  active: form.active
})

const behaviorFilled = (behavior: RuleBehavior) => {
  const argument = behaviorArgument(behavior.type)
  if (!argument) return true
  const fields = argument.kind === 'group' ? argument.fields : [argument]
  return fields.every(({ field }) => String(behavior[field] ?? '').trim())
}

const argumentKind = (operator: string) => {
  if (!takesArgument(operator)) return 'none'
  return takesNetworkList(operator) ? 'network-list' : 'text'
}

export const clearsArgument = (from: string, to: string) => argumentKind(from) !== argumentKind(to)

const listMissing = (condition: Condition) =>
  takesNetworkList(condition.operator) && !condition.argument.trim()

const conditionFilled = (condition: Condition) =>
  Boolean(condition.variable.trim()) && !listMissing(condition)

export const isValid = (form: RuleForm) =>
  Boolean(form.name.trim()) &&
  form.criteria.every((group) => group.every(conditionFilled)) &&
  form.behaviors.length > 0 &&
  form.behaviors.every(behaviorFilled)

export const criteriaErrorsOf = (form: RuleForm, copy: RuleBuilderCopy) =>
  form.criteria.map((group) =>
    group.map((condition) => ({
      ...(condition.variable.trim() ? {} : { variable: copy.variableRequired }),
      ...(listMissing(condition) ? { argument: copy.networkListRequired } : {})
    }))
  )
