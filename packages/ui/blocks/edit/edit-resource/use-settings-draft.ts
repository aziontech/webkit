import { useLeaveGuard, type UseLeaveGuardReturn } from '@aziontech/ui/use-leave-guard'
import {
  computed,
  type ComputedRef,
  type MaybeRefOrGetter,
  nextTick,
  reactive,
  toValue,
  watch
} from 'vue'

export interface UseSettingsDraftOptions<T> {
  /** Unsaved edits the form opens with on top of the record, so it starts dirty. */
  draft?: Partial<T>
  /** The app's save request is in flight: the form locks until it ends. */
  loading?: MaybeRefOrGetter<boolean>
  /** Why the app's save failed; the edits are kept and the form stays dirty. */
  error?: MaybeRefOrGetter<string>
  /** Checks the form before a save; false stops it. */
  validate?: () => boolean
  /** Hands a valid form to the app, which sends the save. */
  submit?: (event: Event, values: T) => void
  /** Runs when the save is handed to the app. */
  onStart?: () => void
  /** Runs once the app's save ended without an error and the form is the new baseline. */
  onSaved?: () => void
  /** Runs when the app's save ended with an error. */
  onFailed?: (message: string) => void
}

export interface UseSettingsDraftReturn<T> {
  /** The editable copy of the record. */
  form: T
  /** The save is in flight. */
  saving: ComputedRef<boolean>
  /** The form differs from the last saved record. */
  dirty: ComputedRef<boolean>
  /** Validates, then hands the form to the app. */
  save: (event?: Event) => void
  /** Hands the form to the app again without validating, as a Try again or Redeploy action does. */
  commit: (event?: Event) => void
  /** Puts the last saved record back. */
  discard: () => void
  /** The leave guard, scoped to the settings tab: warns on reload, asks before a tab or route change, and drives the leave dialog while the form is dirty. */
  leave: UseLeaveGuardReturn<T>
}

const copyOf = <T>(value: T): T => JSON.parse(JSON.stringify(value)) as T

export function useSettingsDraft<T extends object>(
  record: T,
  options: UseSettingsDraftOptions<T> = {}
): UseSettingsDraftReturn<T> {
  const form = reactive(copyOf(record)) as T
  const saving = computed(() => toValue(options.loading) ?? false)

  const settled = () =>
    new Promise<void>((resolve) => {
      if (!saving.value) return resolve()
      const stop = watch(saving, (next) => {
        if (next) return
        stop()
        resolve()
      })
    })

  const leave = useLeaveGuard(() => form as T, {
    scope: 'tab',
    onDiscard: (baseline) => Object.assign(form, baseline),
    onSave: () => {
      save()
      return settled()
    }
  })
  leave.commit(copyOf(record))
  Object.assign(form, options.draft)

  const land = () => {
    const message = toValue(options.error) ?? ''
    if (message) {
      options.onFailed?.(message)
      return
    }
    leave.commit()
    options.onSaved?.()
  }

  watch(saving, (now, before) => {
    if (before && !now) land()
  })

  const commit = async (event: Event = new Event('submit')) => {
    options.onStart?.()
    options.submit?.(event, copyOf(form))
    await nextTick()
    if (!saving.value) land()
  }

  function save(event?: Event) {
    if (saving.value) return
    if (options.validate && !options.validate()) return
    commit(event)
  }

  const discard = () => {
    leave.discard()
  }

  return { form, saving, dirty: leave.isDirty, save, commit, discard, leave }
}
