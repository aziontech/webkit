import { computed, inject, type MaybeRefOrGetter, provide, readonly, ref, toValue } from 'vue'

import { type ComboboxContext, ComboboxInjectionKey } from '../injection-key'

export function provideComboboxContext(
  count: MaybeRefOrGetter<number>,
  ready: MaybeRefOrGetter<boolean>
): ComboboxContext {
  const loadingMore = ref<boolean>(false)
  const ctx: ComboboxContext = {
    count: computed(() => toValue(count)),
    ready: computed(() => toValue(ready)),
    loadingMore: readonly(loadingMore),
    setLoadingMore: (loading) => (loadingMore.value = loading)
  }
  provide(ComboboxInjectionKey, ctx)
  return ctx
}

export function useComboboxContext(): ComboboxContext {
  const ctx = inject(ComboboxInjectionKey, null)
  if (!ctx) throw new Error('useComboboxContext must be used within <Combobox>.')
  return ctx
}
