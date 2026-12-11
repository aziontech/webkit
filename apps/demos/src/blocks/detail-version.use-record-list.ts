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

import type { RecordListProps } from './detail-version.detail-version-lists'

export interface UseRecordListReturn<T> {
  /** The records the table shows: the prop, or the sample when it is left out. */
  records: ComputedRef<T[]>
  /** Whether the record drawer is open. */
  drawerOpen: WritableComputedRef<boolean>
  /** Id of the record in the drawer; empty while adding. */
  editingId: Readonly<Ref<string>>
  /** The record in the drawer, if it is not a new one. */
  editing: ComputedRef<T | undefined>
  /** Opens the drawer on a record, or on a new one. */
  openRecord: (record?: T) => void
  /** Call after a submit or remove: closes the drawer once the request ends without an error. */
  sent: () => Promise<void>
}

export function useRecordList<T extends { id: string }>(
  props: RecordListProps<T>,
  sample: () => T[]
): UseRecordListReturn<T> {
  const records = computed(() => props.records ?? (props.loading ? [] : sample()))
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

  const openRecord = (record?: T) => {
    editingId.value = record?.id ?? ''
    open.value = true
  }
  const sent = async () => {
    pending.value = true
    await nextTick()
    if (!props.saving) settle()
  }
  const editing = computed(() => records.value.find((record) => record.id === editingId.value))

  return { records, drawerOpen, editingId: readonly(editingId), editing, openRecord, sent }
}
