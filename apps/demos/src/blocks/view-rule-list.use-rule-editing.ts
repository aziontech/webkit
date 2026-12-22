import { toast } from '@aziontech/ui/toast'
import {
  computed,
  type ComputedRef,
  type MaybeRefOrGetter,
  ref,
  toValue,
  type WritableComputedRef
} from 'vue'

import { type RuleDetails, type RuleForm, type RuleSeed, takesArgument } from './view-rule-list.rule-builder'
import { phaseLabel } from './view-rule-list.rule-list'
import { RULE_LIST_COPY, type RuleListCopy } from './view-rule-list.rule-list-copy'
import { sampleApplicationRules, sampleRuleDetails } from './view-rule-list.sample'
import type { RuleListPhase, RuleListRule } from './view-rule-list.vue'

/** The rules as the app saved them and the rule open in the builder; it sends no request. */
export interface UseRuleEditingReturn {
  /** The rules, as saved. */
  rules: ComputedRef<RuleListRule[]>
  /** The builder is open. */
  builderOpen: WritableComputedRef<boolean>
  /** The rule open in the builder, or nothing for a new one. */
  editingRule: ComputedRef<RuleSeed | null>
  /** The phase a new rule starts in. */
  newRulePhase: ComputedRef<RuleListPhase>
  /** Takes the new order once the app saved it. */
  commitOrder: (next: RuleListRule[]) => void
  /** Opens a rule in the builder. */
  openRule: (row: RuleListRule | null) => void
  /** Opens the builder for a new rule. */
  addRule: (phase?: RuleListPhase) => void
  /** Takes the rule the app saved from the builder and says so in a toast. */
  applyRule: (form: RuleForm) => void
}

const fallbackDetails = (row: RuleListRule): RuleDetails => ({
  criteria: [
    {
      conditions: [{ join: null, variable: '${uri}', operator: 'starts-with', argument: '/' }]
    }
  ],
  behaviors: [{ type: row.phase === 'response' ? 'enable-gzip' : 'deliver' }]
})

const detailsOf = (form: RuleForm): RuleDetails => ({
  criteria: form.criteria.map((group) => ({
    conditions: group.map(({ variable, operator, argument }, index) => ({
      join: index ? 'and' : null,
      variable,
      operator,
      argument: takesArgument(operator) ? argument : ''
    }))
  })),
  behaviors: form.behaviors.map(({ id: _id, ...behavior }) => behavior)
})

const seedFor = (row: RuleListRule, saved?: RuleDetails): RuleSeed => ({
  name: row.name,
  description: row.description,
  phase: row.phase,
  ...(saved ?? sampleRuleDetails[row.id] ?? fallbackDetails(row)),
  status: row.active ? 'Active' : 'Inactive'
})

const updatedRule = (row: RuleListRule, form: RuleForm, author: string): RuleListRule => ({
  ...row,
  name: form.name.trim(),
  description: form.description.trim(),
  active: form.active,
  modified: new Date(),
  author
})

const createdRule = (id: string, form: RuleForm, author: string): RuleListRule => ({
  id,
  name: form.name.trim(),
  description: form.description.trim(),
  phase: form.phase,
  author,
  modified: new Date(),
  active: form.active,
  locked: false
})

export function useRuleEditing(
  copy: MaybeRefOrGetter<RuleListCopy> = RULE_LIST_COPY,
  initialRules: readonly RuleListRule[] = sampleApplicationRules
): UseRuleEditingReturn {
  const rules = ref<RuleListRule[]>(initialRules.map((item) => ({ ...item })))
  const builderOpen = ref(false)
  const editingRule = ref<RuleSeed | null>(null)
  const editingRow = ref<RuleListRule | null>(null)
  const newRulePhase = ref<RuleListPhase>('request')
  const savedDetails = new Map<string, RuleDetails>()
  let createdCount = 0

  const openRule = (row: RuleListRule | null) => {
    editingRow.value = row
    editingRule.value = row ? seedFor(row, savedDetails.get(row.id)) : null
    builderOpen.value = true
  }

  const applyRule = (form: RuleForm) => {
    const text = toValue(copy)
    const row = editingRow.value
    if (row) {
      savedDetails.set(row.id, detailsOf(form))
      const updated = updatedRule(row, form, text.you)
      rules.value = rules.value.map((item) => (item.id === row.id ? updated : item))
      toast.success(text.ruleSaved(updated.name), { description: text.ruleSavedDescription })
      return
    }
    const created = createdRule(`re-new-${(createdCount += 1)}`, form, text.you)
    savedDetails.set(created.id, detailsOf(form))
    rules.value = [...rules.value, created]
    toast.success(text.ruleAdded(created.name), {
      description: text.ruleAddedDescription(phaseLabel(form.phase, text)),
      actions: [{ label: text.edit, onClick: () => openRule(created) }]
    })
  }

  return {
    rules: computed(() => rules.value),
    builderOpen: computed({
      get: () => builderOpen.value,
      set: (value) => {
        builderOpen.value = value
      }
    }),
    editingRule: computed(() => editingRule.value),
    newRulePhase: computed(() => newRulePhase.value),
    commitOrder: (next) => {
      rules.value = next
    },
    openRule,
    addRule: (phase = 'request') => {
      newRulePhase.value = phase
      openRule(null)
    },
    applyRule
  }
}
