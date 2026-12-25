import type { PromptInputMenuOption } from '../../types'
import { FAVORITES } from './model-picker'

export function inRailFilter(
  item: PromptInputMenuOption,
  activeProvider: string,
  favoriteKeys: string[]
): boolean {
  if (activeProvider === FAVORITES) return favoriteKeys.includes(item.value)
  return !activeProvider || item.provider === activeProvider
}

export function matchesQuery(
  item: PromptInputMenuOption,
  providerLabel: string,
  needle: string
): boolean {
  return (
    item.label.toLowerCase().includes(needle) ||
    (item.description?.toLowerCase().includes(needle) ?? false) ||
    providerLabel.toLowerCase().includes(needle)
  )
}
