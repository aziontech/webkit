import type { ComputedRef, InjectionKey, Ref } from 'vue'

/** State the Combobox shares with ComboboxLoadMore. */
export interface ComboboxContext {
  /** Rows the list shows now. */
  count: ComputedRef<number>
  /** The list is ready: not loading, no error and at least one row. */
  ready: ComputedRef<boolean>
  /** The next options are loading; the listbox reports itself busy. */
  loadingMore: Readonly<Ref<boolean>>
  /** Marks the next options as loading. */
  setLoadingMore: (loading: boolean) => void
}

export const ComboboxInjectionKey: InjectionKey<ComboboxContext> = Symbol('Combobox')
