import { computed, type ComputedRef, type MaybeRefOrGetter, toValue } from 'vue'

import { type AttributeEditorFit, fitOf } from '../lib/rows'
import type { AttributeEditorSize } from '../types'

const GROUP_LEAD = 90

export interface AttributeEditorLayoutProps {
  reorderable: boolean
  size: AttributeEditorSize
  limit?: number
  groupLimit?: number
  disabled: boolean
}

export interface UseAttributeEditorLayoutOptions<TItem> {
  customRow: MaybeRefOrGetter<boolean>
  grouped: MaybeRefOrGetter<boolean>
  groupList: MaybeRefOrGetter<TItem[][]>
  columns: MaybeRefOrGetter<number>
}

export interface UseAttributeEditorLayoutReturn<TItem> {
  rowReorderShown: (group: TItem[]) => boolean
  groupReorderShown: ComputedRef<boolean>
  actionCount: (group: TItem[]) => number
  fit: ComputedRef<AttributeEditorFit>
  atLimit: (group: TItem[]) => boolean
  canAddGroup: ComputedRef<boolean>
}

export function useAttributeEditorLayout<TItem>(
  props: AttributeEditorLayoutProps,
  options: UseAttributeEditorLayoutOptions<TItem>
): UseAttributeEditorLayoutReturn<TItem> {
  const rowReorderShown = (group: TItem[]) =>
    props.reorderable && !toValue(options.customRow) && group.length > 1
  const controlCount = (group: TItem[]) => (rowReorderShown(group) ? 4 : 1)
  const below = (count: number, limit: number | undefined) => limit === undefined || count < limit
  return {
    atLimit: (group) => !below(group.length, props.limit),
    canAddGroup: computed(
      () => !props.disabled && below(toValue(options.groupList).length, props.groupLimit)
    ),
    rowReorderShown,
    groupReorderShown: computed(
      () => props.reorderable && toValue(options.grouped) && toValue(options.groupList).length > 1
    ),
    actionCount: (group) => (rowReorderShown(group) ? 3 : 1),
    fit: computed(() =>
      fitOf(
        toValue(options.columns),
        Math.max(1, ...toValue(options.groupList).map(controlCount)),
        props.size,
        toValue(options.grouped) ? GROUP_LEAD : 0
      )
    )
  }
}
