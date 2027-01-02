import { computed, type ComputedRef, type MaybeRefOrGetter, ref, toValue } from 'vue'

import type { TransferListItems, TransferListSide } from '../injection-key'

export interface UseTransferListSelectionOptions {
  items: (side: TransferListSide) => TransferListItems
  keyField: MaybeRefOrGetter<string>
  disabled: MaybeRefOrGetter<boolean>
}

export interface UseTransferListSelectionReturn {
  anyLoading: ComputedRef<boolean>
  isLoading: (side: TransferListSide) => boolean
  setLoading: (side: TransferListSide, value: boolean) => void
  keyOf: (item: unknown, index: number) => string | number
  isSelected: (side: TransferListSide, index: number) => boolean
  hasSelection: (side: TransferListSide) => boolean
  setSelected: (side: TransferListSide, index: number, value: boolean) => void
  toggleSelection: (side: TransferListSide, index: number) => void
  clearSelection: (side: TransferListSide) => void
}

export function useTransferListSelection(
  options: UseTransferListSelectionOptions
): UseTransferListSelectionReturn {
  const loading = ref<Record<TransferListSide, boolean>>({ source: false, target: false })
  const anyLoading = computed(() => loading.value.source || loading.value.target)
  const isLoading = (side: TransferListSide): boolean => loading.value[side]
  const setLoading = (side: TransferListSide, value: boolean): void => {
    loading.value = { ...loading.value, [side]: value }
  }

  const selection = ref<Record<TransferListSide, Set<string | number>>>({
    source: new Set(),
    target: new Set()
  })

  const keyOf = (item: unknown, index: number): string | number => {
    const field = toValue(options.keyField)
    const value = field && item && typeof item === 'object' ? Reflect.get(item, field) : undefined
    return typeof value === 'string' || typeof value === 'number' ? value : index
  }

  const keyAt = (side: TransferListSide, index: number): string | number =>
    keyOf(options.items(side)[index], index)

  const isSelected = (side: TransferListSide, index: number): boolean =>
    selection.value[side].has(keyAt(side, index))

  const hasSelection = (side: TransferListSide): boolean =>
    selection.value[side].size > 0 &&
    options.items(side).some((_, index) => isSelected(side, index))

  const locked = (side: TransferListSide): boolean => toValue(options.disabled) || isLoading(side)

  const setSelected = (side: TransferListSide, index: number, value: boolean): void => {
    if (locked(side)) return
    const key = keyAt(side, index)
    if (selection.value[side].has(key) === value) return
    const next = new Set(selection.value[side])
    if (value) next.add(key)
    else next.delete(key)
    selection.value = { ...selection.value, [side]: next }
  }

  const toggleSelection = (side: TransferListSide, index: number): void =>
    setSelected(side, index, !isSelected(side, index))

  const clearSelection = (side: TransferListSide): void => {
    selection.value = { ...selection.value, [side]: new Set() }
  }

  return {
    anyLoading,
    isLoading,
    setLoading,
    keyOf,
    isSelected,
    hasSelection,
    setSelected,
    toggleSelection,
    clearSelection
  }
}
