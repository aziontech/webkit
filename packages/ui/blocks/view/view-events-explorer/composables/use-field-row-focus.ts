import { nextTick, type Ref } from 'vue'

/** Keeps the keyboard focus in the fields panel while a field moves between its lists. */
export interface UseFieldRowFocusReturn {
  /** Runs the move of a field, then focuses its checkbox where it landed, else the nearest row of the list it left, else the search field. */
  moveField: (id: string, list: string[], move: () => void) => Promise<void>
}

export function useFieldRowFocus(
  panelEl: Readonly<Ref<HTMLElement | null>>,
  focusSearch: () => void
): UseFieldRowFocusReturn {
  const checkboxOf = (id: string) => {
    const row = panelEl.value?.querySelector(`[data-field-row="${CSS.escape(id)}"]`)
    if (!row || row.closest('[hidden]')) return null
    return row.querySelector<HTMLInputElement>('input[type="checkbox"]:not(:disabled)')
  }

  const moveField = async (id: string, list: string[], move: () => void) => {
    const active = document.activeElement
    const held = active?.closest<HTMLElement>('[data-field-row]')?.dataset.fieldRow === id
    const typed = held && active?.matches(':focus-visible')
    move()
    if (!held) return
    await nextTick()
    if (active?.isConnected) return
    const index = list.indexOf(id)
    const candidates = [id, ...list.slice(index + 1), ...list.slice(0, index).reverse()]
    for (const candidate of candidates) {
      const checkbox = checkboxOf(candidate)
      if (!checkbox) continue
      checkbox.focus({ preventScroll: !typed })
      return
    }
    focusSearch()
  }

  return { moveField }
}
