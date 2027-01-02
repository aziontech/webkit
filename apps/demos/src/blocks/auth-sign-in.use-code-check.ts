import { type MaybeRefOrGetter, readonly, type Ref, ref, toValue, watch } from 'vue'

/** Why the app did not accept a code: `rejected` goes on the field, any other value is a notice. */
export type AuthCodeFailure = 'rejected' | 'unreachable'

export interface CodeCheckMessages {
  /** The message when nothing was entered. */
  empty: string
  /** The message when the code is shorter than its length. */
  short: string
  /** The message when the app rejects the code. */
  rejected: string
}

export interface UseCodeCheckOptions {
  /** The code the person types, bound to the input. */
  code: Ref<string>
  /** How many characters a full code has. */
  length: MaybeRefOrGetter<number>
  /** The messages of the field. */
  messages: MaybeRefOrGetter<CodeCheckMessages>
  /** Moves focus back to the code input. */
  focus: () => void
  /** The app is checking the code. */
  loading: MaybeRefOrGetter<boolean>
  /** The app's answer to the last check: `rejected`, `unreachable`, a message, or empty. */
  error: MaybeRefOrGetter<string>
  /** Hands a well-formed code to the app. */
  onSubmit: (event: Event, code: string) => void
  /** True while another request of the screen is in flight: the check does not start. */
  blocked?: () => boolean
}

export interface UseCodeCheckReturn {
  /** The validation or rejection message of the field; empty shows none. */
  error: Readonly<Ref<string>>
  /** Checks the length and hands a full code to the app. */
  submit: (event: Event) => void
  /** Clears the message, as the person types. */
  clearError: () => void
  /** Clears the code and the message. */
  reset: () => void
}

export function useCodeCheck(options: UseCodeCheckOptions): UseCodeCheckReturn {
  const { code, focus, onSubmit, blocked = () => false } = options
  const error = ref('')

  watch(
    () => [toValue(options.error), toValue(options.loading)] as const,
    ([answer, loading]) => {
      if (loading || answer !== 'rejected') return
      error.value = toValue(options.messages).rejected
      code.value = ''
      focus()
    },
    { immediate: true }
  )

  const submit = (event: Event) => {
    if (toValue(options.loading) || blocked()) return
    const messages = toValue(options.messages)
    if (code.value.length < toValue(options.length)) {
      error.value = code.value ? messages.short : messages.empty
      focus()
      return
    }
    error.value = ''
    onSubmit(event, code.value)
  }

  const clearError = () => {
    error.value = ''
  }

  const reset = () => {
    code.value = ''
    error.value = ''
  }

  return { error: readonly(error), submit, clearError, reset }
}
