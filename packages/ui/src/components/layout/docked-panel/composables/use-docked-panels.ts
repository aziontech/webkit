import { computed, type ComputedRef, inject, provide } from 'vue'

import { type DockedPanelsContext, DockedPanelsInjectionKey } from '../injection-key'
import { coveringEntry, createDockedPanels } from '../lib/docked-panels'

export interface UseDockedPanelsReturn {
  /** What the layout measures and its panels read. */
  docked: DockedPanelsContext
  /** Whether a panel covers the layout, so the rest of it is inert. */
  covered: ComputedRef<boolean>
}

export function useDockedPanels(): UseDockedPanelsReturn {
  const outer = inject(DockedPanelsInjectionKey, null)
  const docked = outer ?? createDockedPanels()
  if (!outer) provide(DockedPanelsInjectionKey, docked)
  const covered = computed(() => coveringEntry(docked) !== undefined)
  return { docked, covered }
}
