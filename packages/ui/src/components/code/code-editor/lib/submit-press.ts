import {
  matchesShortcut,
  parseShortcutKeys,
  toAriaKeyshortcuts
} from '../../../../composables/use-shortcuts/lib/keys'

const SUBMIT_KEYS = 'meta+enter'

export const submitKeyshortcuts = (): string => toAriaKeyshortcuts(SUBMIT_KEYS)

export function isSubmitPress(event: KeyboardEvent): boolean {
  const combination = parseShortcutKeys(SUBMIT_KEYS)
  if (!combination || event.isComposing || event.keyCode === 229 || event.repeat) return false
  return matchesShortcut(event, combination)
}
