import type { MaybeRefOrGetter, Ref } from 'vue'
import { readonly, ref, toValue, watch } from 'vue'

import { useSubmitFocus } from '../../lib/use-submit-focus'

export interface UseOutcomeFocusOptions {
  areaEl: Readonly<Ref<HTMLElement | null>>
  successId: MaybeRefOrGetter<string>
  loading: MaybeRefOrGetter<boolean>
  submitted: MaybeRefOrGetter<boolean>
}

export interface UseOutcomeFocusReturn {
  formHeight: Readonly<Ref<number>>
  rememberFocus: () => void
}

export function useOutcomeFocus({
  areaEl,
  successId,
  loading,
  submitted
}: UseOutcomeFocusOptions): UseOutcomeFocusReturn {
  const formHeight = ref(0)

  watch(
    () => toValue(submitted),
    (done) => {
      if (done) formHeight.value = areaEl.value?.offsetHeight ?? 0
    }
  )

  const { holdFocus } = useSubmitFocus(
    {
      get loading() {
        return toValue(loading)
      },
      get submitted() {
        return toValue(submitted)
      }
    },
    areaEl,
    () => document.getElementById(toValue(successId))?.focus()
  )

  return { formHeight: readonly(formHeight), rememberFocus: holdFocus }
}
