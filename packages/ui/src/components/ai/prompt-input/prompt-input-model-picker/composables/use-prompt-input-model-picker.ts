import {
  computed,
  type ComputedRef,
  nextTick,
  onMounted,
  readonly,
  type Ref,
  ref,
  watch
} from 'vue'

import { isMac as platformIsMac } from '../../../../../composables/use-menu-root/lib/command-keys'
import { useShortcutsEnabled } from '../../../../../composables/use-shortcuts/use-shortcuts-enabled'
import type {
  PromptInputModelPickerSource,
  UseModelPickerCatalogReturn
} from './use-model-picker-catalog'
import { useModelPickerCatalog } from './use-model-picker-catalog'
import type { UseModelPickerFavoritesReturn } from './use-model-picker-favorites'
import { useModelPickerFavorites } from './use-model-picker-favorites'

export interface UsePromptInputModelPickerReturn
  extends UseModelPickerCatalogReturn, UseModelPickerFavoritesReturn {
  open: Readonly<Ref<boolean>>
  dialogOpen: Readonly<Ref<boolean>>
  dialogMounted: Readonly<Ref<boolean>>
  query: Readonly<Ref<string>>
  activeProvider: Readonly<Ref<string>>
  favoriteShortcut: ComputedRef<string | undefined>
  setActiveProvider: (next: string) => void
  setOpen: (next: boolean) => void
  setDialogOpen: (next: boolean) => void
  setQuery: (next: string) => void
  openDialog: () => void
}

export function usePromptInputModelPicker(
  props: PromptInputModelPickerSource,
  model: Ref<string>,
  mode: Ref<string>,
  favoriteKeys: Ref<string[]>,
  listEl: Ref<HTMLElement | null>
): UsePromptInputModelPickerReturn {
  const { enabled: shortcutsEnabled } = useShortcutsEnabled()

  const open = ref(false)
  const dialogOpen = ref(false)
  const dialogMounted = ref(false)
  const query = ref('')
  const activeProvider = ref('')
  const isMac = ref(false)

  const catalog = useModelPickerCatalog(props, model, mode, favoriteKeys, query, activeProvider)
  const favorites = useModelPickerFavorites(favoriteKeys, isMac)

  const favoriteShortcut = computed<string | undefined>(() =>
    shortcutsEnabled.value ? (isMac.value ? 'Meta+D' : 'Control+D') : undefined
  )

  const setActiveProvider = (next: string): void => void (activeProvider.value = next)
  const setOpen = (next: boolean): void => void (open.value = next)
  const setDialogOpen = (next: boolean): void => void (dialogOpen.value = next)
  const setQuery = (next: string): void => void (query.value = next)
  function openDialog(): void {
    if (dialogMounted.value) dialogOpen.value = true
    else dialogMounted.value = true
  }

  watch(open, async (isOpen) => {
    if (!isOpen) {
      query.value = ''
      return
    }
    await nextTick()
    await nextTick()
    listEl.value?.querySelector<HTMLElement>('[data-autofocus]')?.focus({ preventScroll: true })
  })

  onMounted(() => {
    isMac.value = platformIsMac()
  })

  return {
    ...catalog,
    ...favorites,
    shortcutsEnabled,
    favoriteShortcut,
    open: readonly(open),
    dialogOpen: readonly(dialogOpen),
    dialogMounted: readonly(dialogMounted),
    query: readonly(query),
    activeProvider: readonly(activeProvider),
    setActiveProvider,
    setOpen,
    setDialogOpen,
    setQuery,
    openDialog
  }
}
