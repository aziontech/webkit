import { useEscapeToCancel } from '@aziontech/ui/use-escape-to-cancel'
import { useLeaveGuard, type UseLeaveGuardReturn } from '@aziontech/ui/use-leave-guard'
import { toAriaKeyshortcuts, useShortcuts, useShortcutsEnabled } from '@aziontech/ui/use-shortcuts'
import { focusFirstInvalid } from '@aziontech/ui/utils/focus-invalid'
import {
  computed,
  type ComputedRef,
  type MaybeRefOrGetter,
  nextTick,
  readonly,
  type Ref,
  ref,
  toValue,
  watch
} from 'vue'

import type { PageCopy } from './create-page.page-copy'

/** Options of `useCreateForm`. */
export interface UseCreateFormOptions<T> {
  /** The draft the unsaved-changes guard watches. */
  source: () => T
  /** The form element: the submit shortcut belongs to it and submits it. */
  formEl: Ref<HTMLFormElement | null>
  /** The name of the submit shortcut in the shortcuts list. */
  shortcutLabel: MaybeRefOrGetter<string>
  /** The block's copy: the shortcut group. */
  copy: MaybeRefOrGetter<PageCopy>
  /** Checks the draft and flags its fields; false stops the submit. */
  validate: () => boolean
  /** The app's create request is in flight: the form locks and the submit spins. */
  loading: MaybeRefOrGetter<boolean>
  /** Why the app's create request failed, shown inline under the page title. */
  error: MaybeRefOrGetter<string>
  /** Runs with a valid draft: the part emits its submit for the app to send. */
  onSubmit: (event: Event) => void
  /** Runs once the person agreed to leave: the part emits its cancel. */
  onCancel: (event: MouseEvent | KeyboardEvent) => void
}

/** What `useCreateForm` returns. */
export interface UseCreateFormReturn<T> {
  /** The unsaved-changes guard, for the discard dialog. */
  guard: UseLeaveGuardReturn<T>
  /** Why the last request failed, shown inline under the page title; empty when it did not. */
  failure: ComputedRef<string>
  /** How many requests have ended; keys the failure alert so a repeated failure is announced again. */
  attempt: Readonly<Ref<number>>
  /** True while the request runs. */
  submitting: ComputedRef<boolean>
  /** What makes a Button this form's submit: its type, its loading state and the shortcut it answers to. Bind it with `v-bind`. */
  submitButton: ComputedRef<{
    type: 'submit'
    loading: boolean
    'aria-keyshortcuts': string | undefined
  }>
  /** Asks before leaving a changed draft, then cancels; Cancel, Back and Escape run it. */
  leave: (event: MouseEvent | KeyboardEvent) => Promise<void>
  /** Validates the draft and hands it to the app, or focuses the first invalid field. */
  submit: (event: Event) => Promise<void>
}

const SUBMIT_KEYS = 'meta+enter'
const SAVE_KEYS = 'meta+s'

export function useCreateForm<T>(options: UseCreateFormOptions<T>): UseCreateFormReturn<T> {
  const submitting = computed(() => toValue(options.loading))
  const failure = computed(() => toValue(options.error))

  const guard = useLeaveGuard(options.source, {
    enabled: () => !submitting.value
  })

  const leave = async (event: MouseEvent | KeyboardEvent) => {
    if (await guard.confirmLeave()) options.onCancel(event)
  }

  useEscapeToCancel(leave, { enabled: () => !submitting.value })

  useShortcuts(
    [SUBMIT_KEYS, SAVE_KEYS].map((keys) => ({
      keys,
      label: () => toValue(options.shortcutLabel),
      group: () => toValue(options.copy).shortcutGroup,
      element: options.formEl,
      when: () => !submitting.value,
      handler: () => options.formEl.value?.requestSubmit()
    }))
  )

  const { enabled: shortcutsEnabled } = useShortcutsEnabled()

  const submitButton = computed(() => ({
    type: 'submit' as const,
    loading: submitting.value,
    'aria-keyshortcuts': shortcutsEnabled.value
      ? `${toAriaKeyshortcuts(SUBMIT_KEYS)} ${toAriaKeyshortcuts(SAVE_KEYS)}`
      : undefined
  }))

  const submit = async (event: Event) => {
    if (submitting.value) return
    if (!options.validate()) {
      await focusFirstInvalid(options.formEl.value)
      return
    }
    options.onSubmit(event)
  }

  const attempt = ref(0)

  watch(submitting, (now, before) => {
    if (before && !now) attempt.value += 1
  })

  watch([failure, attempt], async ([next]) => {
    if (!next) return
    await nextTick()
    options.formEl.value?.querySelector('[role="alert"]')?.scrollIntoView({ block: 'nearest' })
  })

  return { guard, failure, attempt: readonly(attempt), submitting, submitButton, leave, submit }
}
