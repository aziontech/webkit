import { useLeaveGuard, type UseLeaveGuardReturn } from '@aziontech/ui/use-leave-guard'
import { useShortcuts } from '@aziontech/ui/use-shortcuts'
import { nextTick, type Ref, watch } from 'vue'

export interface UseImportDrawerOptions<T> {
  /** Whether the drawer is open. */
  open: Ref<boolean>
  /** The insert is in flight: the guard and the shortcut are off. */
  busy: () => boolean
  /** The form element Cmd+Enter submits. */
  formEl: Ref<HTMLFormElement | null>
  /** What the guard compares: the file and the mapping. */
  source: () => T
  /** Drops the file and mapping once leaving is confirmed. */
  onDiscard: () => void
}

export interface UseImportDrawerReturn<T> {
  /** The leave guard of the drawer's form. */
  guard: UseLeaveGuardReturn<T>
  /** Opens at once; closes only after the guard confirms leaving. */
  requestOpen: (next: boolean) => Promise<void>
  /** Makes the current file and mapping the baseline, as after opening or inserting. */
  settle: () => void
}

export function useImportDrawer<T>(options: UseImportDrawerOptions<T>): UseImportDrawerReturn<T> {
  const { open, busy, formEl, source, onDiscard } = options
  const guard = useLeaveGuard(source, {
    enabled: () => open.value && !busy(),
    onDiscard: () => onDiscard()
  })

  const settle = () => {
    nextTick(() => guard.commit())
  }

  const requestOpen = async (next: boolean) => {
    if (next) {
      open.value = true
      return
    }
    if (await guard.confirmLeave()) open.value = false
  }

  watch(open, (isOpen) => {
    if (isOpen) settle()
  })

  useShortcuts({
    keys: 'meta+enter',
    label: 'Insert rows',
    group: 'Drawer',
    element: formEl,
    when: () => open.value && !busy(),
    handler: () => formEl.value?.requestSubmit()
  })

  return { guard, requestOpen, settle }
}
