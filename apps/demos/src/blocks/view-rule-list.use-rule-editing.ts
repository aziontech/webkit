import { toast } from '@aziontech/ui/toast'
import { computed, type ComputedRef, type Ref, ref, type WritableComputedRef } from 'vue'

import { type RuleForm, type RuleSeed, seedFor } from './view-rule-list.rule-builder'
import { phaseLabel } from './view-rule-list.rule-list'
import { sampleApplicationRules } from './view-rule-list.sample'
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
  /** The builder's save is in flight. */
  builderSaving: ComputedRef<boolean>
  /** Saves what the builder submitted after a short delay, then closes it. */
  submitRule: (event: SubmitEvent, form: RuleForm) => void
}

const updatedRule = (row: RuleListRule, form: RuleForm): RuleListRule => ({
  ...row,
  name: form.name.trim(),
  description: form.description.trim(),
  active: form.active,
  modified: new Date(),
  author: 'You'
})

const createdRule = (id: string, form: RuleForm): RuleListRule => ({
  id,
  name: form.name.trim(),
  description: form.description.trim(),
  phase: form.phase,
  author: 'You',
  modified: new Date(),
  active: form.active,
  locked: false
})

const afterDelay = (busy: Ref<boolean>, done: () => void) => {
  if (busy.value) return
  busy.value = true
  setTimeout(() => {
    done()
    busy.value = false
  }, 900)
}

const toastSaved = (rule: RuleListRule) =>
  toast.success(`${rule.name} saved.`, {
    description: 'The rule runs with its new criteria and behaviors.'
  })

const toastAdded = (rule: RuleListRule, onEdit: () => void) =>
  toast.success(`${rule.name} added.`, {
    description: `It runs last in the ${phaseLabel(rule.phase)} phase. Move it to change when it runs.`,
    actions: [{ label: 'Edit', onClick: onEdit }]
  })

export function useRuleEditing(): UseRuleEditingReturn {
  const rules = ref<RuleListRule[]>(sampleApplicationRules.map((item) => ({ ...item })))
  const saving = ref(false)
  const builderOpen = ref(false)
  const builderSaving = ref(false)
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
    const row = editingRow.value
    if (row) {
      const updated = updatedRule(row, form)
      rules.value = rules.value.map((item) => (item.id === row.id ? updated : item))
      toastSaved(updated)
      return
    }
    const created = createdRule(`re-new-${(createdCount += 1)}`, form)
    rules.value = [...rules.value, created]
    toastAdded(created, () => openRule(created))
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
    onSave: (_event, next) => afterDelay(saving, () => (rules.value = next)),
    openRule,
    addRule: (phase = 'request') => {
      newRulePhase.value = phase
      openRule(null)
    },
    builderSaving: computed(() => builderSaving.value),
    submitRule: (_event, form) =>
      afterDelay(builderSaving, () => {
        applyRule(form)
        builderOpen.value = false
      })
  }
}
