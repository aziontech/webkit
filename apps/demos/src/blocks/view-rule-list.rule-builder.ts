import type { RuleListCopy } from './view-rule-list.rule-list-copy'
import type { RuleListPhase } from './view-rule-list.vue'

export type OptionSource = 'policies' | 'cache-settings' | 'services'
export type ArgumentField =
  | 'target'
  | 'policyId'
  | 'serviceId'
  | 'cacheId'
  | 'capturedArray'
  | 'subject'
  | 'regex'
export type DragScope = 'behavior'

export interface BuilderPhase {
  value: RuleListPhase
  label: string
  description: string
}

export interface TextArgument {
  kind: 'text'
  field: ArgumentField
  placeholder: string
  label: string
}

export interface SelectArgument {
  kind: 'select'
  field: ArgumentField
  source: OptionSource
  placeholder: string
  label: string
}

export interface GroupField {
  field: ArgumentField
  placeholder: string
  label: string
}

export interface GroupArgument {
  kind: 'group'
  fields: GroupField[]
}

export type BehaviorArgument = TextArgument | SelectArgument | GroupArgument

export interface BehaviorDefinition {
  value: string
  label: string
  phases: RuleListPhase[]
  argument: BehaviorArgument | null
}

export type BehaviorFields = Partial<Record<ArgumentField, string>>

export interface BehaviorSeed extends BehaviorFields {
  type: string
}

export interface Behavior extends BehaviorSeed {
  id: number
}

export type ConditionJoin = 'and' | 'or' | null

export type Condition = {
  id: number
  join: ConditionJoin
  variable: string
  operator: string
  argument: string
}

export interface SeedCondition {
  join: ConditionJoin
  variable: string
  operator: string
  argument: string
}

export interface RuleDetails {
  criteria: { conditions: SeedCondition[] }[]
  behaviors: BehaviorSeed[]
}

export interface RuleSeed extends RuleDetails {
  name: string
  description: string
  phase: RuleListPhase
  status: string
}

export interface RuleForm {
  name: string
  description: string
  phase: RuleListPhase
  criteria: Condition[][]
  behaviors: Behavior[]
  active: boolean
}

export interface DragState {
  scope: DragScope | null
  from: number
  over: number
}

/** One option of an argument select. */
export interface CatalogOption {
  /** The stored value. */
  value: string
  /** The label shown. */
  label: string
}

/** A policy the Apply Policy behavior can pick. */
export interface CatalogPolicy extends CatalogOption {
  /** `any` also runs in the response phase. */
  scope: 'request' | 'any'
}

/** What the rule builder offers: the behaviors, the variables and the records the arguments pick from. */
export interface RuleBuilderCatalog {
  /** Every behavior, with the phases it runs in and its argument. */
  behaviors: BehaviorDefinition[]
  /** The variables of both phases. */
  variables: string[]
  /** The variables only one phase has. */
  phaseVariables: Record<RuleListPhase, string[]>
  /** The policies Apply Policy picks from. */
  policies: CatalogPolicy[]
  /** The cache settings and the services the other selects pick from. */
  optionSources: Record<Exclude<OptionSource, 'policies'>, CatalogOption[]>
}

export const builderPhasesOf = (copy: RuleListCopy): [BuilderPhase, ...BuilderPhase[]] => [
  {
    value: 'request',
    label: copy.phaseTitle(copy.phaseRequest),
    description: copy.phaseRequestDescription
  },
  {
    value: 'response',
    label: copy.phaseTitle(copy.phaseResponse),
    description: copy.phaseResponseDescription
  }
]

export const operatorsOf = (copy: RuleListCopy): CatalogOption[] => [
  { value: 'is-equal', label: copy.operatorIsEqual },
  { value: 'is-not-equal', label: copy.operatorIsNotEqual },
  { value: 'starts-with', label: copy.operatorStartsWith },
  { value: 'does-not-start-with', label: copy.operatorDoesNotStartWith },
  { value: 'matches', label: copy.operatorMatches },
  { value: 'does-not-match', label: copy.operatorDoesNotMatch },
  { value: 'exists', label: copy.operatorExists },
  { value: 'does-not-exist', label: copy.operatorDoesNotExist }
]

export const criteriaColumns = (copy: RuleListCopy) => [
  { key: 'variable', label: copy.criteriaVariable, required: true },
  { key: 'operator', label: copy.criteriaOperator },
  { key: 'argument', label: copy.criteriaArgument }
]

export const takesArgument = (operator: string) =>
  operator !== 'exists' && operator !== 'does-not-exist'
export const isTerminalBehavior = (value: string) =>
  ['deliver', 'deny', 'no-content', 'redirect-301', 'redirect-302'].includes(value)
export const behaviorArgumentNote = (
  source: OptionSource,
  phase: RuleListPhase,
  copy: RuleListCopy
) => (source === 'policies' && phase === 'response' ? copy.policiesResponseNote : '')

export const catalogLookup = (catalog: RuleBuilderCatalog) => {
  const byValue = Object.fromEntries(
    catalog.behaviors.map((behavior) => [behavior.value, behavior])
  )
  const behaviorArgument = (value: string) => byValue[value]?.argument ?? null
  const behaviorOptions = (source: OptionSource, phase: RuleListPhase): CatalogOption[] => {
    if (source === 'policies') {
      return catalog.policies
        .filter((policy) => phase !== 'response' || policy.scope === 'any')
        .map(({ value, label }) => ({ value, label }))
    }
    return catalog.optionSources[source] ?? []
  }
  const behaviorFilled = (behavior: Behavior) => {
    const argument = behaviorArgument(behavior.type)
    if (!argument) return true
    const fields: { field: ArgumentField }[] =
      argument.kind === 'group' ? argument.fields : [argument]
    return fields.every(({ field }) => String(behavior[field] ?? '').trim())
  }
  return {
    behaviorLabel: (value: string) => byValue[value]?.label ?? value,
    behaviorArgument,
    textArgument: (value: string) => behaviorArgument(value) as TextArgument,
    selectArgument: (value: string) => behaviorArgument(value) as SelectArgument,
    groupArgument: (value: string) => behaviorArgument(value) as GroupArgument,
    behaviorsFor: (phase: RuleListPhase) =>
      catalog.behaviors.filter((behavior) => behavior.phases.includes(phase)),
    behaviorAllowedIn: (value: string, phase: RuleListPhase) =>
      Boolean(byValue[value]?.phases.includes(phase)),
    behaviorOptions,
    variablesFor: (phase: RuleListPhase) =>
      [...catalog.variables, ...catalog.phaseVariables[phase]]
        .sort((a, b) => a.localeCompare(b))
        .map((value) => ({ value })),
    formIsValid: (form: RuleForm) =>
      Boolean(form.name.trim()) &&
      form.criteria.every((group) => group.every((condition) => condition.variable.trim())) &&
      form.behaviors.length > 0 &&
      form.behaviors.every(behaviorFilled)
  }
}

export type RuleCatalogLookup = ReturnType<typeof catalogLookup>

export const moveItem = <T>(list: T[], index: number, direction: number) => {
  const target = index + direction
  if (target < 0 || target >= list.length) return
  const [moved] = list.splice(index, 1)
  if (moved === undefined) return
  list.splice(target, 0, moved)
}

export const reorderItem = <T>(list: T[], from: number, to: number) => {
  if (from < 0 || to < 0 || from === to || from >= list.length || to >= list.length) return
  const [moved] = list.splice(from, 1)
  if (moved === undefined) return
  list.splice(to, 0, moved)
}

export const BEHAVIOR_ROW_CLASS =
  'relative grid grid-cols-1 items-start gap-(--spacing-xs) rounded-(--shape-card) transition ' +
  'motion-reduce:transition-none ' +
  'data-dragging:scale-[0.98] data-dragging:opacity-70 data-dragging:outline-2 data-dragging:outline-(--accent) data-dragging:outline-dashed ' +
  'data-drop:before:pointer-events-none data-drop:before:absolute data-drop:before:inset-x-0 data-drop:before:-top-(--spacing-2xs) data-drop:before:border-t-2 ' +
  "data-drop:before:border-(--accent) data-drop:before:content-[''] " +
  '@sm/behaviors:grid-cols-[minmax(0,1fr)_auto] @2xl/behaviors:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_auto]'

export const DRAG_HANDLE_CLASS =
  'inline-flex size-10 shrink-0 cursor-grab items-center justify-center rounded-(--shape-button) text-(--text-muted) outline-none transition-colors ' +
  'hover:bg-(--bg-hover) hover:text-(--text-default) focus-ring active:cursor-grabbing motion-reduce:transition-none'

export const ruleFormFactory = () => {
  let nextId = 0
  const uid = () => (nextId += 1)
  const newCondition = (): Condition => ({
    id: uid(),
    join: null,
    variable: '',
    operator: 'is-equal',
    argument: ''
  })
  const newBehavior = (): Behavior => ({ id: uid(), type: 'deliver' })
  const blankForm = (): RuleForm => ({
    name: '',
    description: '',
    phase: 'request',
    criteria: [[newCondition()]],
    behaviors: [newBehavior()],
    active: true
  })
  const formFor = (seed: RuleSeed | null): RuleForm =>
    !seed
      ? blankForm()
      : {
          name: seed.name,
          description: seed.description,
          phase: seed.phase,
          criteria: seed.criteria.map((group) =>
            group.conditions.map(({ join, variable, operator, argument }, index) => ({
              id: uid(),
              join: index ? (join ?? 'and') : null,
              variable,
              operator,
              argument
            }))
          ),
          behaviors: seed.behaviors.map((behavior) => ({ ...behavior, id: uid() })),
          active: seed.status === 'Active'
        }
  return { newCondition, newBehavior, blankForm, formFor }
}
