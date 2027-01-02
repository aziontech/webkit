import { useEntryFocus } from '@aziontech/ui/use-entry-focus'
import { type MaybeRefOrGetter, nextTick, onMounted, type Ref, toValue, watch } from 'vue'

const FIRST_FIELD = 'input:not([type=hidden]):not([disabled]), textarea:not([disabled])'

export interface UseCreateOutcomeOptions {
  /** What the last create request ended in: empty, `failed` or `created`. */
  outcome: Ref<string>
  /** Why the organization was not created. */
  error: MaybeRefOrGetter<string>
  /** The create request is in flight. */
  loading: MaybeRefOrGetter<boolean>
  /** Focus the first visible field when the screen mounts. */
  autofocus: MaybeRefOrGetter<boolean>
  /** The form whose first field takes the focus. */
  formEl: Readonly<Ref<HTMLElement | null>>
}

export function useCreateOutcome(options: UseCreateOutcomeOptions): void {
  const { outcome } = options

  useEntryFocus(() => {
    if (!toValue(options.autofocus)) return
    void nextTick(() => {
      const fields = [...(options.formEl.value?.querySelectorAll<HTMLElement>(FIRST_FIELD) ?? [])]
      fields.find((field) => field.getClientRects().length > 0)?.focus()
    })
  })

  onMounted(() => {
    if (toValue(options.error)) outcome.value = 'failed'
  })

  watch(
    () => toValue(options.error),
    (next) => {
      if (next && !toValue(options.loading)) outcome.value = 'failed'
    }
  )

  watch(
    () => toValue(options.loading),
    (now, before) => {
      if (!before || now) return
      outcome.value = toValue(options.error) ? 'failed' : 'created'
    }
  )
}
