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

import { type SaveFailureText, useSaveFailure, type UseSaveFailureReturn } from './edit-resource.use-save-failure'

export interface UseSettingsDraftOptions<T> {
  /** Unsaved edits the form opens with on top of the record, so it starts dirty; a record that arrives later replaces them. */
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
  /** The words of the error toast with Try again a failed save raises; left out, `onFailed` reports it. */
  failure?: () => SaveFailureText
  /** Runs when the saved values are back in the form: on Discard, and when a new record arrives. Drops the field errors. */
  onReset?: () => void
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

const settled = (saving: ComputedRef<boolean>) =>
  new Promise<void>((resolve) => {
    if (!saving.value) return resolve()
    const stop = watch(saving, (next) => {
      if (next) return
      stop()
      resolve()
    })
  })

const landSave = <T>(
  options: UseSettingsDraftOptions<T>,
  failure: UseSaveFailureReturn,
  commit: () => void
) => {
  const message = toValue(options.error) ?? ''
  if (message) {
    failure.show(message)
    options.onFailed?.(message)
    return
  }
  commit()
  options.onSaved?.()
}

export function useSettingsDraft<T extends object>(
  record: MaybeRefOrGetter<T>,
  options: UseSettingsDraftOptions<T> = {}
): UseSettingsDraftReturn<T> {
  const savedCopy = () => copyOf(toValue(record))
  const form = reactive(savedCopy()) as T
  const saving = computed(() => toValue(options.loading) ?? false)

  const failure = useSaveFailure({
    text: options.failure,
    error: () => toValue(options.error) ?? '',
    retry: (event) => save(event)
  })
  const restore = (values: T) => {
    Object.assign(form, values)
    failure.dismiss()
    options.onReset?.()
  }

  const leave = useLeaveGuard(() => form as T, {
    scope: 'tab',
    onDiscard: restore,
    onSave: () => {
      save()
      return settled(saving)
    }
  })
  leave.commit(savedCopy())
  Object.assign(form, options.draft)

  watch(
    () => JSON.stringify(toValue(record)),
    () => {
      restore(savedCopy())
      leave.commit()
    }
  )

  const land = () => landSave(options, failure, () => leave.commit())

  watch(saving, (now, before) => {
    if (now) failure.dismiss()
    else if (before) land()
  })

  const commit = async (event: Event = new Event('submit')) => {
    failure.dismiss()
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
