import { computed, type Ref, ref, shallowRef, watch, type WritableComputedRef } from 'vue'

export interface UseRowDeleteOptions<Row extends { id: string }> {
  items: Ref<Row[]>
  deleting: () => boolean
  deleteError: () => string
  controlled: () => boolean
  onDelete: (event: Event, row: Row) => void
  onDeleted: () => void
}

export interface UseRowDeleteReturn<Row> {
  pending: Readonly<Ref<Row | null>>
  open: WritableComputedRef<boolean>
  ask: (row: Row) => void
  confirm: (event: Event) => void
}

export function useRowDelete<Row extends { id: string }>(
  options: UseRowDeleteOptions<Row>
): UseRowDeleteReturn<Row> {
  const pending = shallowRef<Row | null>(null)
  const shown = ref(false)
  const open = computed({
    get: () => shown.value,
    set: (next: boolean) => {
      shown.value = next
    }
  })

  const ask = (row: Row) => {
    pending.value = row
    open.value = true
  }

  const confirm = (event: Event) => {
    const row = pending.value
    if (!row || options.deleting()) return
    options.onDelete(event, row)
    if (options.controlled()) return
    options.items.value = options.items.value.filter((item) => item.id !== row.id)
    open.value = false
  }

  watch(options.deleting, (now, before) => {
    if (!before || now || options.deleteError()) return
    open.value = false
    options.onDeleted()
  })

  return { pending: computed(() => pending.value), open, ask, confirm }
}
