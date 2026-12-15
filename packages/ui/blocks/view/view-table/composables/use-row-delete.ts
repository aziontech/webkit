import { computed, readonly, type Ref, ref, shallowRef, watch, type WritableComputedRef } from 'vue'

export interface UseRowDeleteOptions<Row extends { id: string }> {
  /** The rows the page shows; a sample delete drops the row from them. */
  items: Ref<Row[]>
  /** The delete is in flight. */
  deleting: () => boolean
  /** Why the delete was refused. */
  deleteError: () => string
  /** The app owns the rows (`resources` or `fetch`): the page only emits. */
  controlled: () => boolean
  /** Emits the delete for the app to run. */
  onDelete: (event: Event, row: Row) => void
  /** Called when a delete the app ran ends with no error. */
  onDeleted: () => void
}

export interface UseRowDeleteReturn<Row> {
  /** The row the dialog asks about. */
  pending: Readonly<Ref<Row | null>>
  /** The confirm dialog is open. */
  open: WritableComputedRef<boolean>
  /** Opens the dialog for a row. */
  ask: (row: Row) => void
  /** The dialog's confirm: emits the delete, and drops a sample row at once. */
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

  return { pending: readonly(pending), open, ask, confirm }
}
