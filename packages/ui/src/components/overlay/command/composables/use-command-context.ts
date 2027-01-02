import { inject } from 'vue'

import { type CommandContext, CommandInjectionKey } from '../injection-key'

export function useCommandContext(): CommandContext {
  const ctx = inject(CommandInjectionKey, null)
  if (!ctx) {
    throw new Error('useCommandContext must be used within <Command>.')
  }
  return ctx
}
