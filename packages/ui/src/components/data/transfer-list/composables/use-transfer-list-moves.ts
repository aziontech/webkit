import { computed, type MaybeRefOrGetter, toValue } from 'vue'

import type {
  TransferListContext,
  TransferListItems,
  TransferListMoveDirection,
  TransferListSide,
  TransferListValue
} from '../injection-key'
import { useTransferListSelection } from './use-transfer-list-selection'

export interface UseTransferListMovesOptions {
  pair: MaybeRefOrGetter<TransferListValue>
  write: (next: TransferListValue) => void
  keyField: MaybeRefOrGetter<string>
  disabled: MaybeRefOrGetter<boolean>
  moveOnDoubleClick: MaybeRefOrGetter<boolean>
  onMove: (
    event: Event,
    payload: { direction: TransferListMoveDirection; items: TransferListItems }
  ) => void
  onItemDoubleClick: (
    event: MouseEvent,
    payload: { list: TransferListSide; item: unknown; index: number }
  ) => void
}

const labelOf = (item: unknown): string => {
  if (typeof item === 'string' || typeof item === 'number') return String(item)
  if (item && typeof item === 'object') {
    const label = Reflect.get(item, 'label')
    if (typeof label === 'string' || typeof label === 'number') return String(label)
  }
  return ''
}

const fromSideOf = (direction: TransferListMoveDirection): TransferListSide =>
  direction === 'to-target' ? 'source' : 'target'

const directionFrom = (side: TransferListSide): TransferListMoveDirection =>
  side === 'source' ? 'to-target' : 'to-source'

const transferIndexes = (
  pair: TransferListValue,
  fromSide: TransferListSide,
  indexes: number[]
): { next: TransferListValue; moved: TransferListItems } => {
  const [from, to] = fromSide === 'source' ? pair : [pair[1], pair[0]]
  const indexSet = new Set(indexes)
  const moved = indexes.map((i) => from[i])
  const remaining = from.filter((_, i) => !indexSet.has(i))
  const grown = [...to, ...moved]
  return { next: fromSide === 'source' ? [remaining, grown] : [grown, remaining], moved }
}

export function useTransferListMoves(options: UseTransferListMovesOptions): TransferListContext {
  const keyField = computed<string>(() => toValue(options.keyField))
  const disabled = computed<boolean>(() => toValue(options.disabled))

  const items = (side: TransferListSide): TransferListItems =>
    toValue(options.pair)[side === 'source' ? 0 : 1]

  const selection = useTransferListSelection({ items, keyField, disabled })
  const { anyLoading, isSelected } = selection

  const locked = (): boolean => disabled.value || anyLoading.value

  const transfer = (event: Event, fromSide: TransferListSide, indexes: number[]): void => {
    const { next, moved } = transferIndexes(toValue(options.pair), fromSide, indexes)
    options.write(next)
    selection.clearSelection(fromSide)
    options.onMove(event, { direction: directionFrom(fromSide), items: moved })
  }

  const move = (event: Event, direction: TransferListMoveDirection): void => {
    if (locked()) return
    const fromSide = fromSideOf(direction)
    const indexes = items(fromSide)
      .map((_, index) => index)
      .filter((index) => isSelected(fromSide, index))
    if (indexes.length) transfer(event, fromSide, indexes)
  }

  const moveAll = (event: Event, direction: TransferListMoveDirection): void => {
    if (locked()) return
    const fromSide = fromSideOf(direction)
    const indexes = items(fromSide).map((_, index) => index)
    if (indexes.length) transfer(event, fromSide, indexes)
  }

  const itemDoubleClick = (event: MouseEvent, side: TransferListSide, index: number): void => {
    if (locked()) return
    const list = items(side)
    options.onItemDoubleClick(event, { list: side, item: list[index], index })
    if (!toValue(options.moveOnDoubleClick) || index < 0 || index >= list.length) return
    transfer(event, side, [index])
  }

  return {
    keyField,
    disabled,
    anyLoading,
    items,
    count: (side) => items(side).length,
    labelOf,
    itemKey: selection.keyOf,
    isSelected,
    toggleSelection: selection.toggleSelection,
    setSelected: selection.setSelected,
    hasSelection: selection.hasSelection,
    move,
    moveAll,
    itemDoubleClick,
    isLoading: selection.isLoading,
    setLoading: selection.setLoading
  }
}
