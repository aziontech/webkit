import { computed, type ComputedRef, nextTick, type Ref, ref, watch } from 'vue'

import {
  type ArgumentField,
  type Behavior,
  type RuleForm,
  type RuleSeed
} from './view-rule-list.rule-builder'
import type { RuleListPhase } from './view-rule-list.vue'

/** The rule builder form's validation and submit. */
export interface UseRuleBuilderFormReturn {
  /** The save is in flight. */
  submitting: ComputedRef<boolean>
  /** The name is missing after a submit. */
  nameError: ComputedRef<boolean>
  /** The criteria errors per group and condition after a submit. */
  criteriaErrors: ComputedRef<Record<string, string>[][]>
  /** A required behavior argument is empty after a submit. */
  argumentMissing: (behavior: Behavior, field: ArgumentField) => boolean
  /** Validates, then hands the form to the app, which saves it and closes the drawer. */
  submit: (event: SubmitEvent) => void
}

/** How the form saves. */
export interface RuleBuilderSave {
  /** The app is saving the rule. */
  saving: () => boolean
  /** The form is complete. */
  isValid: (form: RuleForm) => boolean
  /** Hands the valid form to the app. */
  onSubmit: (event: SubmitEvent) => void
}

/** What the form opens with. */
export interface RuleBuilderSeed {
  /** The drawer is open. */
  open: Ref<boolean>
  /** The rule being edited, or nothing for a new one. */
  seed: () => RuleSeed | null
  /** The phase a new rule starts in. */
  newPhase: () => RuleListPhase
  /** Builds the form for a seed. */
  formFor: (seed: RuleSeed | null) => RuleForm
}

const INVALID_FIELD =
  ':is(input, textarea, button)[aria-invalid="true"], :is(input, textarea, button)[aria-required="true"]'

export function useRuleBuilderForm(
  form: RuleForm,
  { open, seed, newPhase, formFor }: RuleBuilderSeed,
  formEl: Ref<HTMLElement | null>,
  { saving, isValid, onSubmit }: RuleBuilderSave
): UseRuleBuilderFormReturn {
  const submitted = ref(false)

  watch(
    open,
    (isOpen) => {
      if (!isOpen) return
      Object.assign(form, formFor(seed()))
      if (!seed()) form.phase = newPhase()
      submitted.value = false
    },
    { immediate: true }
  )

  const submit = (event: SubmitEvent) => {
    submitted.value = true
    if (saving()) return
    if (!isValid(form)) {
      nextTick(() => formEl.value?.querySelector<HTMLElement>(INVALID_FIELD)?.focus())
      return
    }
    onSubmit(event)
  }

  return {
    submitting: computed(saving),
    nameError: computed(() => submitted.value && !form.name.trim()),
    criteriaErrors: computed(() =>
      submitted.value
        ? form.criteria.map((group) =>
            group.map((condition): Record<string, string> =>
              condition.variable.trim() ? {} : { variable: 'Enter the variable to compare.' }
            )
          )
        : []
    ),
    argumentMissing: (behavior, field) => submitted.value && !String(behavior[field] ?? '').trim(),
    submit
  }
}
