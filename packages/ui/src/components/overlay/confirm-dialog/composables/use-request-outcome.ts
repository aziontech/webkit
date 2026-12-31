import type { ModelRef, Ref } from 'vue'
import { readonly, ref, watch } from 'vue'

export interface RequestOutcomeOptions {
  open: ModelRef<boolean>
  startsOpen: boolean
  loading: () => boolean
  error: () => string
  standing: () => boolean
}

export interface RequestOutcome {
  failure: Readonly<Ref<string>>
  ask: () => void
}

export function useRequestOutcome({
  open,
  startsOpen,
  loading,
  error,
  standing
}: RequestOutcomeOptions): RequestOutcome {
  const isOpen = () => open.value ?? startsOpen
  const failure = ref(isOpen() && !loading() ? error() : '')
  let asked = false

  watch([isOpen, loading, error], ([shown, busy, message], [wasShown, wasBusy, before]) => {
    if (!shown) asked = false
    if (!shown || busy) failure.value = ''
    else if (wasShown || message !== before || standing()) failure.value = message

    if (asked && wasBusy && !busy && !message) open.value = false
  })

  return {
    failure: readonly(failure),
    ask: () => {
      asked = true
    }
  }
}
