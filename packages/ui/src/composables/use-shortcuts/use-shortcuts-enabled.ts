import {
  computed,
  type ComputedRef,
  getCurrentInstance,
  hasInjectionContext,
  inject,
  type InjectionKey,
  type MaybeRefOrGetter,
  onMounted,
  onScopeDispose,
  provide,
  shallowReactive,
  toValue
} from 'vue'

/** What `useShortcutsEnabled` returns. */
export interface UseShortcutsEnabledReturn {
  /** Whether keyboard shortcuts are on: the `keyboardShortcuts` of the nearest `ConfigProvider` chain, on with none. */
  enabled: ComputedRef<boolean>
}

export const ShortcutsEnabledInjectionKey: InjectionKey<ComputedRef<boolean>> =
  Symbol('ShortcutsEnabled')

const rootSwitches = shallowReactive(new Set<ComputedRef<boolean>>())
const rootEnabled = computed(() => Array.from(rootSwitches).every((on) => on.value))

export function provideShortcutsEnabled(enabled: MaybeRefOrGetter<boolean>): ComputedRef<boolean> {
  const parent = inject(ShortcutsEnabledInjectionKey, null)
  const resolved = computed(() => (parent ? parent.value : true) && toValue(enabled) !== false)
  provide(ShortcutsEnabledInjectionKey, resolved)
  if (!parent && getCurrentInstance()) {
    onMounted(() => rootSwitches.add(resolved))
    onScopeDispose(() => rootSwitches.delete(resolved))
  }
  return resolved
}

export function useShortcutsEnabled(): UseShortcutsEnabledReturn {
  const enabled =
    (hasInjectionContext() ? inject(ShortcutsEnabledInjectionKey, null) : null) ?? rootEnabled
  return { enabled }
}
