import { computed, nextTick, onScopeDispose, type Ref, ref, type WritableComputedRef } from 'vue'

import type { TabsTabRegistration, TabsValue } from '../injection-key'

export interface UseTabsSelectionReturn {
  activeValue: WritableComputedRef<TabsValue | null>
  seed: (tab: TabsTabRegistration) => void
  release: (tabValue: TabsValue) => void
}

export function useTabsSelection(
  model: Ref<TabsValue | null | undefined>,
  defaultValue: TabsValue | null,
  tabs: Readonly<Ref<readonly TabsTabRegistration[]>>
): UseTabsSelectionReturn {
  const internalValue = ref<TabsValue | null>(defaultValue)
  const isControlled = () => model.value !== undefined
  let ownsModel = false
  let seeding = false
  let disposed = false
  onScopeDispose(() => {
    disposed = true
  })

  const activeValue = computed<TabsValue | null>({
    get: () => (model.value === undefined ? internalValue.value : model.value),
    set: (next) => {
      const previous = model.value
      if (previous === undefined) internalValue.value = next
      model.value = next
      if (previous !== next) ownsModel = model.value === next
    }
  })

  const seed = (tab: TabsTabRegistration) => {
    if (seeding || tab.disabled || activeValue.value !== null) return
    seeding = true
    void nextTick(() => {
      seeding = false
    })
    activeValue.value = tab.value
  }

  const release = (tabValue: TabsValue) => {
    if (activeValue.value !== tabValue || (isControlled() && !ownsModel)) return
    void nextTick(() => {
      const removed = !tabs.value.some((tab) => tab.value === tabValue)
      if (disposed || !removed || activeValue.value !== tabValue) return
      const next = tabs.value.find((tab) => !tab.disabled)?.value ?? null
      if (isControlled()) activeValue.value = next
      else internalValue.value = next
    })
  }

  return { activeValue, seed, release }
}
