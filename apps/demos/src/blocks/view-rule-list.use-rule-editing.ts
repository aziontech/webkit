import { toast } from '@aziontech/ui/toast'
import {
  computed,
  type ComputedRef,
  type MaybeRefOrGetter,
  ref,
  toValue,
  type WritableComputedRef
} from 'vue'

import type { RuleDetails, RuleForm, RuleSeed } from './view-rule-list.rule-builder'
import { phaseLabel } from './view-rule-list.rule-list'
import { RULE_LIST_COPY, type RuleListCopy } from './view-rule-list.rule-list-copy'
import { sampleApplicationRules, sampleRuleDetails } from './view-rule-list.sample'
import type { RuleListPhase, RuleListRule } from './view-rule-list.vue'

/** The rules of the Edit rule variant and the rule open in the builder. */
export interface UseRuleEditingReturn {
  /** The rules, as saved. */
  rules: ComputedRef<RuleListRule[]>
  /** The order is saving. */
  saving: ComputedRef<boolean>
  /** The builder is open. */
  builderOpen: WritableComputedRef<boolean>
  /** The rule open in the builder, or nothing for a new one. */
  editingRule: ComputedRef<RuleSeed | null>
  /** The phase a new rule starts in. */
  newRulePhase: ComputedRef<RuleListPhase>
  /** Saves the new order after a short delay. */
  onSave: (event: MouseEvent, next: RuleListRule[]) => void
  /** Opens a rule in the builder. */
  openRule: (row: RuleListRule | null) => void
  /** Opens the builder for a new rule. */
  addRule: (phase?: RuleListPhase) => void
  /** Takes what the builder saved. */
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

const seedFor = (row: RuleListRule): RuleSeed => ({
  name: row.name,
  description: row.description,
  phase: row.phase,
  ...(sampleRuleDetails[row.id] ?? fallbackDetails(row)),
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
  const saving = ref(false)
  const builderOpen = ref(false)
  const editingRule = ref<RuleSeed | null>(null)
  const editingRow = ref<RuleListRule | null>(null)
  const newRulePhase = ref<RuleListPhase>('request')
  let createdCount = 0

  const openRule = (row: RuleListRule | null) => {
    editingRow.value = row
    editingRule.value = row ? seedFor(row) : null
    builderOpen.value = true
  }

  const applyRule = (form: RuleForm) => {
    const text = toValue(copy)
    const row = editingRow.value
    if (row) {
      const updated = updatedRule(row, form, text.you)
      rules.value = rules.value.map((item) => (item.id === row.id ? updated : item))
      toast.success(text.ruleSaved(updated.name), { description: text.ruleSavedDescription })
      return
    }
    const created = createdRule(`re-new-${(createdCount += 1)}`, form, text.you)
    rules.value = [...rules.value, created]
    toast.success(text.ruleAdded(created.name), {
      description: text.ruleAddedDescription(phaseLabel(form.phase, text)),
      actions: [{ label: text.edit, onClick: () => openRule(created) }]
    })
  }

  return {
    rules: computed(() => rules.value),
    saving: computed(() => saving.value),
    builderOpen: computed({
      get: () => builderOpen.value,
      set: (value) => {
        builderOpen.value = value
      }
    }),
    editingRule: computed(() => editingRule.value),
    newRulePhase: computed(() => newRulePhase.value),
    onSave: (_event, next) => {
      if (saving.value) return
      saving.value = true
      setTimeout(() => {
        rules.value = next
        saving.value = false
      }, 900)
    },
    openRule,
    addRule: (phase = 'request') => {
      newRulePhase.value = phase
      openRule(null)
    },
    applyRule
  }
}
