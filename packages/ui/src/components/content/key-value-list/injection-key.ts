import type { ComputedRef, InjectionKey } from 'vue'

/** Most columns the list shows; fewer in a narrow box. */
export type KeyValueListColumns = 1 | 2 | 3 | 4

/** How each pair is laid out: the label over the value, or the label at the start and the value at the end of one row. */
export type KeyValueListVariant = 'stacked' | 'split'

export interface KeyValueListContext {
  /** The root's resolved data-testid; the shipped parts use their own names. */
  testId: ComputedRef<string>
  /** True while the root is loading; Items render a skeleton in place of their value. */
  loading: ComputedRef<boolean>
  /** The root's layout of each pair. */
  variant: ComputedRef<KeyValueListVariant>
  /** The columns an Item sizes itself for; `group` inside a Group, where two share a row only while the Group has the whole row. */
  columns: ComputedRef<KeyValueListColumns | 'group'>
}

export const KeyValueListInjectionKey: InjectionKey<KeyValueListContext> = Symbol('KeyValueList')
