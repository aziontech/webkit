import { computed, type ComputedRef } from 'vue'

import { useItemRegistry } from '../../../../composables/use-item-registry'
import type { CommandRegisteredItem } from '../injection-key'

export interface UseCommandRegistryReturn {
  items: ComputedRef<CommandRegisteredItem[]>
  register: (item: CommandRegisteredItem) => () => void
  refresh: () => void
}

export function useCommandRegistry(): UseCommandRegistryReturn {
  const registry = useItemRegistry<CommandRegisteredItem>()

  const items = computed(() =>
    registry.items.value.flatMap((entry) => (entry.data ? [entry.data] : []))
  )

  const register = (item: CommandRegisteredItem): (() => void) => {
    const key = Symbol(item.id)
    registry.register(key, item)
    registry.attach(key, item.el.value)
    return () => registry.unregister(key)
  }

  const refresh = (): void => {
    const first = registry.items.value[0]
    if (first?.data) registry.attach(first.id, first.data.el.value)
  }

  return { items, register, refresh }
}
