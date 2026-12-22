import type { ComputedRef, InjectionKey, Ref } from 'vue'

import type { SelectRootContext } from '../../../composables/use-select-root'
import type { SelectOptionItem } from '../select/injection-key'

export type MultiSelectSize = 'small' | 'medium' | 'large'

/** How the trigger shows the selection: joined labels or one removable chip per value. */
export type MultiSelectVariant = 'summary' | 'chips'

/** One entry of the options list: the value, the label text, an icon, a disabled flag and the group it sits under. */
export type MultiSelectOptionItem<TValue = string> = SelectOptionItem<TValue>

export type MultiSelectCommitEvent = MouseEvent | KeyboardEvent

export interface MultiSelectContext extends SelectRootContext {
  /** Current selection. Always an array. */
  modelValue: Readonly<Ref<readonly unknown[]>>
  placeholder: ComputedRef<string>
  /** Recorded label of a value, or the value as text. */
  labelOf: (value: unknown) => string
  variant: ComputedRef<MultiSelectVariant>
  chipLimit: ComputedRef<number>
  searchable: ComputedRef<boolean>
  allowCustom: ComputedRef<boolean>
  /** Options given as data, rendered by the content when it has no default slot. */
  options: ComputedRef<readonly MultiSelectOptionItem<unknown>[]>
  /** The typed text of a searchable trigger. */
  query: Ref<string>
  setQuery: (text: string) => void
  /** Whether an option label passes the typed filter. */
  matches: (label: string) => boolean
  /** Mounted options whose label passes the typed filter. */
  visibleCount: ComputedRef<number>
  /** Whether the typed text should be offered as an Add row. */
  showCreate: ComputedRef<boolean>
  create: (event: MultiSelectCommitEvent) => void
  /** The control that holds focus for the trigger: the input when searchable, else the trigger button. */
  controlEl: Ref<globalThis.HTMLElement | null>
  focusControl: () => void
  /** Set by the content: moves focus into the list for an arrow, Home or End key. */
  navigate: Ref<((key: string) => void) | null>
  /** Set by the content: moves focus to the first control outside the list, such as Load more; false when there is none. */
  enterPanel: Ref<(() => boolean) | null>
}

export const MultiSelectInjectionKey: InjectionKey<MultiSelectContext> = Symbol('MultiSelect')

export interface MultiSelectGroupContext {
  /** Records whether one option of the group passes the typed filter. */
  register: (id: symbol, visible: ComputedRef<boolean>) => void
  unregister: (id: symbol) => void
}

export const MultiSelectGroupInjectionKey: InjectionKey<MultiSelectGroupContext> =
  Symbol('MultiSelectGroup')
