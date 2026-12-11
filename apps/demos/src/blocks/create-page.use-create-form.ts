import { useEscapeToCancel } from '@aziontech/ui/use-escape-to-cancel'
import { toAriaKeyshortcuts, useShortcuts, useShortcutsEnabled } from '@aziontech/ui/use-shortcuts'
import { useUnsavedChanges, type UseUnsavedChangesReturn } from '@aziontech/ui/use-unsaved-changes'
import { focusFirstInvalid } from '@aziontech/ui/utils/focus-invalid'
import {
  computed,
  type ComputedRef,
  type MaybeRefOrGetter,
  nextTick,
  readonly,
  type Ref,
  ref,
  toValue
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
  /** The block's copy: the shortcut group and the fallback failure message. */
  copy: MaybeRefOrGetter<PageCopy>
  /** Checks the draft and flags its fields; false stops the submit. */
  validate: () => boolean
  /** Runs once the request succeeds, to confirm it in a toast. */
  onCreated: () => void
}

/** What `useCreateForm` returns. */
export interface UseCreateFormReturn<T> {
  /** The unsaved-changes guard, for the discard dialog. */
  guard: UseUnsavedChangesReturn<T>
  /** Why the last request failed, shown inline under the page title; empty when it did not. */
  failure: Readonly<Ref<string>>
  /** True while the request runs. */
  submitting: Readonly<Ref<boolean>>
  /** What makes a Button this form's submit: its type, its loading state and the shortcut it answers to. Bind it with `v-bind`. */
  submitButton: ComputedRef<{
    type: 'submit'
    loading: boolean
    'aria-keyshortcuts': string | undefined
  }>
  /** Asks before leaving a changed draft; Cancel, Back and Escape run it. */
  leave: () => Promise<boolean>
  /** Validates the draft, sends the request, and confirms it in a toast or reports it inline. */
  submit: () => Promise<void>
}

const SAVE_FAILURES = 0
const SUBMIT_KEYS = 'meta+enter'
const SAVE_KEYS = 'meta+s'

const sendRequest = (request: { failuresLeft: number }, message: string) =>
  new Promise<void>((resolve, reject) => {
    setTimeout(() => {
      if (request.failuresLeft > 0) {
        request.failuresLeft -= 1
        reject(new Error(message))
        return
      }
      resolve()
    }, 900)
  })

export function useCreateForm<T>(options: UseCreateFormOptions<T>): UseCreateFormReturn<T> {
  const submitting = ref(false)
  const failure = ref('')
  const request = { failuresLeft: SAVE_FAILURES }

  const guard = useUnsavedChanges(options.source, {
    enabled: () => !submitting.value
  })

  const leave = () => guard.confirmLeave()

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

  const submit = async () => {
    if (submitting.value) return
    if (!options.validate()) {
      await focusFirstInvalid(options.formEl.value)
      return
    }
    submitting.value = true
    failure.value = ''
    try {
      await sendRequest(request, toValue(options.copy).requestFailed)
      options.onCreated()
    } catch (error) {
      failure.value = error instanceof Error ? error.message : toValue(options.copy).tryAgain
      await nextTick()
      options.formEl.value?.querySelector('[role="alert"]')?.scrollIntoView({ block: 'nearest' })
    } finally {
      submitting.value = false
    }
  }

  return {
    guard,
    failure: readonly(failure),
    submitting: readonly(submitting),
    submitButton,
    leave,
    submit
  }
}
