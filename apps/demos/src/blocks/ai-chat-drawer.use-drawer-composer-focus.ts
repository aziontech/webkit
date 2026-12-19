import { type MaybeRefOrGetter, nextTick, type Ref, toValue, watch } from 'vue'

export interface UseDrawerComposerFocusTarget {
  focus: () => void
}

export function useDrawerComposerFocus(
  composerEl: Ref<UseDrawerComposerFocusTarget | null>,
  loading: MaybeRefOrGetter<boolean>,
  open: MaybeRefOrGetter<boolean>
): void {
  watch(
    () => toValue(loading),
    (now, before) => {
      if (before && !now) composerEl.value?.focus()
    }
  )

  watch(
    () => toValue(open),
    async (isOpen) => {
      if (!isOpen) return
      await nextTick()
      composerEl.value?.focus()
    },
    { flush: 'post' }
  )
}
