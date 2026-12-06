import { toast } from '@aziontech/ui/toast'
import { useLeaveGuard } from '@aziontech/ui/use-leave-guard'
import type { UseUnsavedChangesReturn } from '@aziontech/ui/use-unsaved-changes'
import {
  type ComputedRef,
  onScopeDispose,
  reactive,
  readonly,
  type Ref,
  ref,
  toRaw,
  watch
} from 'vue'

export interface UseSettingsDraftOptions<T> {
  /** Unsaved edits the form opens with on top of the record, so it starts dirty. */
  draft?: Partial<T>
  /** Opens with the save already in flight. */
  saving?: boolean
  /** How long the sample save takes, in milliseconds, when no `persist` is given. */
  delay?: number
  /** Saves the form on the server; a rejection keeps the edits and raises an error toast with Retry. Left out, a sample save runs. */
  persist?: (value: T) => Promise<unknown>
  /** The error toast title when `persist` rejects; the rejection message is its description. */
  failureTitle?: string
  /** Checks the form before a save; false stops it. */
  validate?: () => boolean
  /** Runs when the save request starts. */
  onStart?: () => void
  /** Runs once the save landed and the form is the new baseline. */
  onSaved?: () => void
  /** The save keeps running after the page unmounts, as a deploy reported by the run store does. */
  outlivesPage?: boolean
}

export interface UseSettingsDraftReturn<T> {
  /** The editable copy of the record. */
  form: T
  /** The save is in flight. */
  saving: Readonly<Ref<boolean>>
  /** The form differs from the last saved record. */
  dirty: ComputedRef<boolean>
  /** Validates, then saves. */
  save: () => void
  /** Saves again without validating, as a Retry or Redeploy action does. */
  commit: () => void
  /** Puts the last saved record back. */
  discard: () => void
  /** The leave guard, registered with the app-wide route guard (`installLeaveGuard`): warns on reload and drives the leave dialog while the form is dirty. */
  leave: UseUnsavedChangesReturn<T>
}

const settled = (saving: Ref<boolean>) =>
  new Promise<void>((resolve) => {
    if (!saving.value) return resolve()
    const stop = watch(saving, (next) => {
      if (next) return
      stop()
      resolve()
    })
  })

const raiseFailure = (title: string | undefined, error: unknown, retry: () => void) =>
  toast.error(title ?? "Changes weren't saved.", {
    description: error instanceof Error ? error.message : undefined,
    duration: 0,
    closable: true,
    actions: [{ label: 'Retry', onClick: retry }]
  })

export function useSettingsDraft<T extends object>(
  record: T,
  options: UseSettingsDraftOptions<T> = {}
): UseSettingsDraftReturn<T> {
  const form = reactive(structuredClone(record)) as T
  const saving = ref(options.saving ?? false)
  let timer: ReturnType<typeof setTimeout> | undefined

  const leave = useLeaveGuard(() => form as T, {
    onDiscard: (baseline) => Object.assign(form, baseline),
    onSave: () => {
      save()
      return settled(saving)
    }
  })
  leave.commit(structuredClone(record))
  Object.assign(form, options.draft)

  const landed = () => {
    leave.commit()
    saving.value = false
    options.onSaved?.()
  }

  const failed = (error: unknown) => {
    saving.value = false
    raiseFailure(options.failureTitle, error, () => save())
  }

  const commit = () => {
    options.onStart?.()
    clearTimeout(timer)
    if (options.persist) {
      saving.value = true
      options.persist(structuredClone(toRaw(form))).then(landed, failed)
      return
    }
    timer = setTimeout(landed, options.delay ?? 900)
  }

  function save() {
    if (options.validate && !options.validate()) return
    saving.value = true
    commit()
  }

  const discard = () => {
    leave.discard()
  }

  onScopeDispose(() => {
    if (!options.outlivesPage) clearTimeout(timer)
  })

  return { form, saving: readonly(saving), dirty: leave.isDirty, save, commit, discard, leave }
}
