import {
  computed,
  type ComputedRef,
  type MaybeRefOrGetter,
  nextTick,
  type Ref,
  ref,
  toValue,
  watch
} from 'vue'

import {
  type ArgumentField,
  type Behavior,
  type RuleForm,
  type RuleSeed
} from './view-rule-list.rule-builder'
import { RULE_LIST_COPY, type RuleListCopy } from './view-rule-list.rule-list-copy'
import type { RuleListPhase } from './view-rule-list.vue'

/** The rule builder form's validation and submit. */
export interface UseRuleBuilderFormReturn {
  /** The app's save request is in flight. */
  submitting: ComputedRef<boolean>
  /** The name is missing after a submit. */
  nameError: ComputedRef<boolean>
  /** The criteria errors per group and condition after a submit. */
  criteriaErrors: ComputedRef<Record<string, string>[][]>
  /** A required behavior argument is empty after a submit. */
  argumentMissing: (behavior: Behavior, field: ArgumentField) => boolean
  /** Validates, then hands the form to the app. */
  submit: (event: Event) => void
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

/** The app's save of the form. */
export interface RuleBuilderSave {
  /** The save request is in flight. */
  saving: () => boolean
  /** Why the last save was refused. */
  saveError: () => string
  /** Hands a valid form to the app. */
  onSubmit: (event: Event) => void
  /** Whether every required field is filled. */
  isValid: (form: RuleForm) => boolean
}

const INVALID_FIELD =
  ':is(input, textarea, button)[aria-invalid="true"], :is(input, textarea, button)[aria-required="true"]'

export function useRuleBuilderForm(
  form: RuleForm,
  { open, seed, newPhase, formFor }: RuleBuilderSeed,
  formEl: Ref<HTMLElement | null>,
  { saving, saveError, onSubmit, isValid }: RuleBuilderSave,
  copy: MaybeRefOrGetter<RuleListCopy> = RULE_LIST_COPY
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

  watch(saving, (now, before) => {
    if (before && !now && !saveError()) open.value = false
  })

  const submit = async (event: Event) => {
    submitted.value = true
    if (saving()) return
    if (!isValid(form)) {
      nextTick(() => formEl.value?.querySelector<HTMLElement>(INVALID_FIELD)?.focus())
      return
    }
    onSubmit(event)
    await nextTick()
    if (!saving() && !saveError()) open.value = false
  }

  return {
    submitting: computed(() => saving()),
    nameError: computed(() => submitted.value && !form.name.trim()),
    criteriaErrors: computed(() =>
      submitted.value
        ? form.criteria.map((group) =>
            group.map((condition): Record<string, string> =>
              condition.variable.trim() ? {} : { variable: toValue(copy).variableRequired }
            )
          )
        : []
    ),
    argumentMissing: (behavior, field) => submitted.value && !String(behavior[field] ?? '').trim(),
    submit
  }
}
