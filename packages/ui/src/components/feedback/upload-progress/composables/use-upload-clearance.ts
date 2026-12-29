import { type MaybeRefOrGetter, toValue, watch } from 'vue'

import { yieldToFocus } from '../../../../utils/yield-to-focus'

export function useUploadClearance(
  root: MaybeRefOrGetter<HTMLElement | null>,
  floating: MaybeRefOrGetter<boolean>
): void {
  watch(
    () => (toValue(floating) ? toValue(root) : null),
    (element, _previous, onCleanup) => {
      if (element) onCleanup(yieldToFocus(element))
    },
    { flush: 'post', immediate: true }
  )
}
