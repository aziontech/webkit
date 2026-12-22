import type { Ref } from 'vue'

import { useAnnouncer } from '../../../../../composables/use-announcer/use-announcer'
import { useShortcutsEnabled } from '../../../../../composables/use-shortcuts/use-shortcuts-enabled'
import { useTranslate } from '../../../../../composables/use-translate'
import * as en from '../../../../../locales/en'
import { keepFavoriteFocus } from '../../lib/favorite-focus'
import { toggleKey } from '../../lib/favorite-keys'
import type { PromptInputMenuOption } from '../../types'

export interface UseModelPickerFavoritesReturn {
  shortcutsEnabled: ReturnType<typeof useShortcutsEnabled>['enabled']
  isFavorite: (option: PromptInputMenuOption) => boolean
  favoriteAction: (option: PromptInputMenuOption) => string
  favoriteName: (option: PromptInputMenuOption) => string
  toggleFavorite: (option: PromptInputMenuOption) => void
  onRowKeydown: (event: KeyboardEvent, option: PromptInputMenuOption) => void
}

export function useModelPickerFavorites(
  favoriteKeys: Ref<string[]>,
  isMac: Ref<boolean>
): UseModelPickerFavoritesReturn {
  const { t } = useTranslate({ promptInput: en.promptInput })
  const { enabled: shortcutsEnabled } = useShortcutsEnabled()
  const { announce } = useAnnouncer()

  function isFavorite(option: PromptInputMenuOption): boolean {
    return favoriteKeys.value.includes(option.value)
  }

  function favoriteAction(option: PromptInputMenuOption): string {
    return isFavorite(option) ? t('promptInput.removeFavorite') : t('promptInput.addFavorite')
  }

  function favoriteName(option: PromptInputMenuOption): string {
    return t(isFavorite(option) ? 'promptInput.removeFavoriteFor' : 'promptInput.addFavoriteFor', {
      model: option.label
    })
  }

  function toggleFavorite(option: PromptInputMenuOption): void {
    const adding = !isFavorite(option)
    void keepFavoriteFocus(String(option.value), () => {
      favoriteKeys.value = toggleKey(favoriteKeys.value, String(option.value))
    })
    announce(
      t(adding ? 'promptInput.favoriteAdded' : 'promptInput.favoriteRemoved', {
        model: option.label
      })
    )
  }

  function onRowKeydown(event: KeyboardEvent, option: PromptInputMenuOption): void {
    if (!shortcutsEnabled.value || event.altKey || event.shiftKey) return
    if (event.key.toLowerCase() !== 'd' || !(isMac.value ? event.metaKey : event.ctrlKey)) return
    event.preventDefault()
    event.stopPropagation()
    toggleFavorite(option)
  }

  return {
    shortcutsEnabled,
    isFavorite,
    favoriteAction,
    favoriteName,
    toggleFavorite,
    onRowKeydown
  }
}
