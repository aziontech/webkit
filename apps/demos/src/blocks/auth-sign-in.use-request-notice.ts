import { readonly, type Ref, ref, watch } from 'vue'

import type { CardNotice } from './auth-sign-in.sign-in-rules'

export interface UseRequestNoticeOptions {
  /** The request is in flight. */
  loading: () => boolean
  /** Why the last request failed; empty when it did not. */
  error: () => string
  /** The notice that answers a finished request. */
  outcome: () => CardNotice | null
}

export interface UseRequestNoticeReturn {
  /** The notice the card shows, if any. */
  cardNotice: Readonly<Ref<CardNotice | null>>
  /** Takes the notice away, as an edit or a new request does. */
  clearNotice: () => void
}

export function useRequestNotice({
  loading,
  error,
  outcome
}: UseRequestNoticeOptions): UseRequestNoticeReturn {
  const cardNotice = ref<CardNotice | null>(error() ? outcome() : null)

  watch(loading, (now, before) => {
    if (before && !now) cardNotice.value = outcome()
  })
  watch(error, (next) => {
    if (next) cardNotice.value = outcome()
    else if (cardNotice.value?.retry && !loading()) cardNotice.value = null
  })

  return {
    cardNotice: readonly(cardNotice),
    clearNotice: () => {
      cardNotice.value = null
    }
  }
}
