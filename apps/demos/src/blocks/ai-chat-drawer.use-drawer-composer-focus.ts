import { useEntryFocus } from '@aziontech/ui/use-entry-focus'
import { type MaybeRefOrGetter, nextTick, type Ref, toValue, watch } from 'vue'

export interface UseDrawerComposerFocusTarget {
  focus: () => void
  $el?: unknown
}

export function useDrawerComposerFocus(
  composerEl: Ref<UseDrawerComposerFocusTarget | null>,
  loading: MaybeRefOrGetter<boolean>,
  open: MaybeRefOrGetter<boolean>
): void {
  const { focusUnlessTouch } = useEntryFocus()

  watch(
    () => toValue(loading),
    (now, before) => {
      if (!before || now || !toValue(open)) return
      const active = globalThis.document?.activeElement
      const idle = !active || active === globalThis.document.body || !active.isConnected
      const box = composerEl.value?.$el as globalThis.Element | undefined
      if (idle || box?.contains(active)) focusUnlessTouch(() => composerEl.value?.focus())
    }
  )

  watch(
    () => toValue(open),
    async (isOpen) => {
      if (!isOpen) return
      await nextTick()
      focusUnlessTouch(() => composerEl.value?.focus())
    },
    { flush: 'post' }
  )
}
