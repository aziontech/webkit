import { computed, type ComputedRef, inject, provide } from 'vue'

import {
  type DockedPanelsContext,
  DockedPanelsHostInjectionKey,
  DockedPanelsInjectionKey
} from '../injection-key'
import { coveringEntry, createDockedPanels } from '../lib/docked-panels'

export interface UseDockedPanelsReturn {
  /** What the layout measures and its panels read. */
  docked: DockedPanelsContext
  /** Whether a panel covers the layout, so the rest of it is inert. */
  covered: ComputedRef<boolean>
}

export function useDockedPanelsHost(): DockedPanelsContext {
  const docked = createDockedPanels()
  provide(DockedPanelsHostInjectionKey, docked)
  return docked
}

export function useDockedPanels(): UseDockedPanelsReturn {
  const docked = inject(DockedPanelsHostInjectionKey, null) ?? createDockedPanels()
  provide(DockedPanelsHostInjectionKey, null)
  provide(DockedPanelsInjectionKey, docked)
  const covered = computed(() => coveringEntry(docked) !== undefined)
  return { docked, covered }
}
