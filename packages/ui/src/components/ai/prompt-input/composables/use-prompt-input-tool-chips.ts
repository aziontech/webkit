import { computed, type ComputedRef, type Ref } from 'vue'

import { restoreFocus } from '../lib/restore-focus'
import { enabledTools, toggleTool } from '../lib/tool-keys'
import type { PromptInputMenuOption } from '../types'

export interface UsePromptInputToolChipsReturn {
  enabled: ComputedRef<PromptInputMenuOption[]>
  toggle: (value: string) => void
  onChipRemove: (value: string) => void
}

export function usePromptInputToolChips(
  tools: () => PromptInputMenuOption[],
  model: Ref<string[]>,
  chipsEl: Readonly<Ref<HTMLElement | null>>,
  focus: () => void
): UsePromptInputToolChipsReturn {
  const enabled = computed<PromptInputMenuOption[]>(() => enabledTools(tools(), model.value))

  function toggle(value: string): void {
    model.value = toggleTool(tools(), model.value, value)
  }

  function onChipRemove(value: string): void {
    toggle(value)
    restoreFocus(chipsEl.value, focus)
  }

  return { enabled, toggle, onChipRemove }
}
