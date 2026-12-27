import { nextTick, watch } from 'vue'

export interface UseCloseWhenSavedOptions {
  /** A drawer's save is in flight. */
  saving: () => boolean
  /** Why the save failed. */
  saveError: () => string
}

export function useCloseWhenSaved(options: UseCloseWhenSavedOptions): (close: () => void) => void {
  let closeOnSaved: (() => void) | null = null

  watch(options.saving, (now, was) => {
    if (!was || now || !closeOnSaved) return
    if (!options.saveError()) closeOnSaved()
    closeOnSaved = null
  })

  return (close) => {
    nextTick(() => {
      if (options.saving()) closeOnSaved = close
      else if (!options.saveError()) close()
    })
  }
}
