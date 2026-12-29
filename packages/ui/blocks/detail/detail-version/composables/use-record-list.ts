import {
  computed,
  type ComputedRef,
  nextTick,
  readonly,
  type Ref,
  ref,
  watch,
  type WritableComputedRef
} from 'vue'

import type { RecordListProps } from '../detail-version-lists'

export interface UseRecordListReturn<T> {
  /** The records the table shows; none when the prop is left out. */
  records: ComputedRef<T[]>
  /** Whether the record drawer is open. */
  drawerOpen: WritableComputedRef<boolean>
  /** Id of the record in the drawer; empty while adding. */
  editingId: Readonly<Ref<string>>
  /** The record in the drawer, if it is not a new one. */
  editing: ComputedRef<T | undefined>
  /** Opens the drawer on a record, or on a new one. */
  openRecord: (record?: T) => void
  /** Call after a submit: closes the drawer once the request ends without an error. */
  sent: () => Promise<void>
  /** Call after a confirmed remove: closes the drawer once the request ends without an error or the record leaves the list. */
  removeSent: () => void
}

export function useRecordList<T extends { id: string }>(
  props: RecordListProps<T>
): UseRecordListReturn<T> {
  const records = computed(() => props.records ?? [])
  const open = ref(false)
  const editingId = ref('')
  const pending = ref(false)

  const drawerOpen = computed({
    get: () => open.value,
    set: (next: boolean) => {
      open.value = next
      if (!next) pending.value = false
    }
  })
  const settle = () => {
    pending.value = false
    if (!props.error) open.value = false
  }
  watch(
    () => props.saving,
    (saving, was) => {
      if (was && !saving && pending.value) settle()
    }
  )

  const removing = ref('')
  const removedGone = computed(
    () => removing.value !== '' && !records.value.some((record) => record.id === removing.value)
  )
  watch([() => props.deleting, removedGone], ([busy, gone], [wasBusy]) => {
    const ended = wasBusy && !busy && !props.deleteError
    if (!removing.value || !(gone || ended)) return
    removing.value = ''
    open.value = false
  })
  const removeSent = () => {
    removing.value = editingId.value
  }

  const openRecord = (record?: T) => {
    removing.value = ''
    editingId.value = record?.id ?? ''
    open.value = true
  }
  const sent = async () => {
    pending.value = true
    await nextTick()
    if (!props.saving) settle()
  }
  const editing = computed(() => records.value.find((record) => record.id === editingId.value))

  return {
    records,
    drawerOpen,
    editingId: readonly(editingId),
    editing,
    openRecord,
    sent,
    removeSent
  }
}
