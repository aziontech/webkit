import type { DropdownMenuItemValue } from '@aziontech/ui/dropdown-menu'
import { readonly, type Ref, ref, watch } from 'vue'

export interface UseVersionDescriptionOptions {
  /** The comment of the version the history opens on. */
  comment: () => string
  /** The `history-open` model. */
  historyOpen: Ref<boolean>
  /** The text in the description editor, owned by the page for its `v-model`. */
  draftText: Ref<string>
  /** Whether the description editor is open, owned by the page for its `v-model`. */
  editing: Ref<boolean>
  /** Emits `save-description`. */
  onSave: (event: MouseEvent | KeyboardEvent, description: string) => void
}

export interface UseVersionDescriptionReturn {
  /** The description as last saved. */
  description: Readonly<Ref<string>>
  /** Opens the history from the tab bar menu, on the editor when `value` is `edit`. */
  openHistory: (event: MouseEvent | KeyboardEvent, value: DropdownMenuItemValue) => void
  /** Saves the edited description and closes the editor. */
  saveDescription: (event: MouseEvent | KeyboardEvent) => void
}

export function useVersionDescription(
  options: UseVersionDescriptionOptions
): UseVersionDescriptionReturn {
  const description = ref('')
  const { draftText, editing } = options

  watch(
    options.comment,
    (next) => {
      description.value = next
    },
    { immediate: true }
  )

  const openHistory = (_event: MouseEvent | KeyboardEvent, value: DropdownMenuItemValue) => {
    if (value === 'history' && options.historyOpen.value) {
      options.historyOpen.value = false
      return
    }
    editing.value = value === 'edit'
    if (editing.value) draftText.value = description.value
    options.historyOpen.value = true
  }
  const saveDescription = (event: MouseEvent | KeyboardEvent) => {
    description.value = draftText.value.trim()
    editing.value = false
    options.onSave(event, description.value)
  }

  return {
    description: readonly(description),
    openHistory,
    saveDescription
  }
}
