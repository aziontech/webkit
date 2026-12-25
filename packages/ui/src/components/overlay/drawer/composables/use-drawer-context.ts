import { inject } from 'vue'

import { type DrawerContext, DrawerInjectionKey } from '../injection-key'

export function useDrawerContext(): DrawerContext {
  const ctx = inject(DrawerInjectionKey, null)
  if (!ctx) {
    throw new Error('useDrawerContext must be used inside <Drawer>.')
  }
  return ctx
}
