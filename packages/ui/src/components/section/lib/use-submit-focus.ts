import { nextTick, type Ref, watch } from 'vue'

/** The part of a form section's props that `useSubmitFocus` reads. */
export interface SubmitFocusSource {
  readonly loading: boolean
  readonly submitted: boolean
}

export interface UseSubmitFocusReturn {
  holdFocus: () => void
}

export function useSubmitFocus(
  source: SubmitFocusSource,
  formEl: Readonly<Ref<HTMLElement | null>>,
  onSubmitted: (sender: HTMLElement) => void
): UseSubmitFocusReturn {
  let sender: HTMLElement | null = null

  const focusedInForm = () => {
    const active = document.activeElement
    return active instanceof HTMLElement && formEl.value?.contains(active) ? active : null
  }

  const focusLost = () => !document.activeElement || document.activeElement === document.body

  watch(
    () => [source.loading, source.submitted] as const,
    async ([loading, submitted], [, wasSubmitted]) => {
      if (submitted && !wasSubmitted) {
        const from = focusedInForm() ?? (focusLost() ? sender : null)
        sender = null
        await nextTick()
        if (from) onSubmitted(from)
        return
      }
      if (loading || !sender) return
      const from = sender
      sender = null
      await nextTick()
      if (focusLost()) from.focus({ preventScroll: true })
    }
  )

  return {
    holdFocus: () => {
      sender = focusedInForm()
    }
  }
}
