import { useUnsavedChanges, type UseUnsavedChangesReturn } from '@aziontech/ui/use-unsaved-changes'
import { focusFirstInvalid } from '@aziontech/ui/utils/focus-invalid'
import {
  computed,
  type ComputedRef,
  inject,
  type InjectionKey,
  type MaybeRefOrGetter,
  nextTick,
  onMounted,
  provide,
  reactive,
  readonly,
  type Ref,
  ref,
  toValue,
  watch
} from 'vue'

import { checkDataStream } from './edit-resource.data-stream-checks'
import type { ResourceCopy } from './edit-resource.resource-copy'
import { sampleDataStream } from './edit-resource.sample'
import type { FieldProblems } from './edit-resource.use-deploy-on-save'

export type DataStreamRecord = typeof sampleDataStream

export interface DataStreamContext {
  /** The editable copy of the stream. */
  form: DataStreamRecord
  /** The save is in flight. */
  saving: Readonly<Ref<boolean>>
  /** The form differs from the saved stream. */
  dirty: ComputedRef<boolean>
  /** The problems the last save found, by field key. */
  errors: FieldProblems
  /** Why the destination refused the test record, shown above the Destination card. */
  destinationError: Readonly<Ref<string>>
  /** Drops the problem of one field once it is edited. */
  clear: (id: string) => void
  /** Drops the problem of one destination field and the destination error. */
  onDestinationChange: (id: string) => void
  /** Validates, then hands the stream to the app, which sends one test record and saves. */
  save: (event?: Event) => void
  /** Puts the saved stream back and drops every problem. */
  discard: () => void
  /** The leave guard: warns on reload and drives the leave dialog while the form is dirty. */
  leave: UseUnsavedChangesReturn<DataStreamRecord>
}

/** What the page reads from the app and hands back to it. */
export interface DataStreamOptions {
  /** The save is in flight. */
  loading: () => boolean
  /** Why the destination refused the test record; empty when the save landed. */
  error: () => string
  /** Hands a valid stream to the app to send its test record and save. */
  submit: (event: Event, values: DataStreamRecord) => void
  /** The block copy; validation messages and the refusal notice read from it. */
  copy: MaybeRefOrGetter<ResourceCopy>
}

const DataStreamInjectionKey: InjectionKey<DataStreamContext> = Symbol('DataStream')

const focusFirstError = (errors: FieldProblems) =>
  nextTick(() => {
    const id = Object.keys(errors)[0]
    const field = id ? document.getElementById(`data-stream-${id}`) : null
    if (field?.matches('input, textarea, select, button')) field.focus()
    else void focusFirstInvalid(field)
  })

const settled = (saving: Readonly<Ref<boolean>>) =>
  new Promise<void>((resolve) => {
    if (!saving.value) return resolve()
    const stop = watch(saving, (next) => {
      if (next) return
      stop()
      resolve()
    })
  })

const guardDataStream = (
  form: DataStreamRecord,
  saving: Readonly<Ref<boolean>>,
  save: () => void
) =>
  useUnsavedChanges(() => form, {
    onDiscard: (baseline) => Object.assign(form, baseline),
    onSave: () => {
      save()
      return settled(saving)
    }
  })

const refuseDestination =
  (
    form: { connector: string },
    errors: FieldProblems,
    destinationError: Ref<string>,
    copy: MaybeRefOrGetter<ResourceCopy>
  ) =>
  (reason: string, focus = true) => {
    const target = form.connector === 'analytics' ? 'analyticsUrl' : 'url'
    destinationError.value = toValue(copy).destinationRefused
    errors[target] = { type: 'invalid', message: reason }
    if (!focus) return
    nextTick(() => document.getElementById('destination')?.scrollIntoView({ block: 'start' }))
    focusFirstError(errors)
  }

export function provideDataStream(options: DataStreamOptions): DataStreamContext {
  const form = reactive(structuredClone(sampleDataStream))
  const saving = computed(() => options.loading())
  const leave = guardDataStream(form, saving, () => save())
  const errors = reactive<FieldProblems>({})
  const destinationError = ref('')

  const clear = (id: string) => {
    if (errors[id]) delete errors[id]
  }

  const onDestinationChange = (id: string) => {
    clear(id)
    destinationError.value = ''
  }

  const refuse = refuseDestination(form, errors, destinationError, options.copy)

  const land = () => {
    const reason = options.error()
    if (reason) refuse(reason)
    else leave.commit()
  }

  async function save(event: Event = new Event('submit')) {
    if (saving.value) return
    destinationError.value = ''
    if (!checkDataStream(form, errors, toValue(options.copy))) {
      focusFirstError(errors)
      return
    }
    options.submit(event, JSON.parse(JSON.stringify(form)) as DataStreamRecord)
    await nextTick()
    if (!options.loading()) land()
  }

  watch(saving, (now, before) => {
    if (before && !now) land()
  })

  onMounted(() => {
    const reason = options.error()
    if (reason) refuse(reason, false)
  })

  const discard = () => {
    leave.discard()
    Object.keys(errors).forEach((key) => delete errors[key])
    destinationError.value = ''
  }

  const context: DataStreamContext = {
    form,
    saving: readonly(saving),
    dirty: leave.isDirty,
    errors,
    destinationError: readonly(destinationError),
    clear,
    onDestinationChange,
    save,
    discard,
    leave
  }
  provide(DataStreamInjectionKey, context)
  return context
}

export function useDataStreamContext(): DataStreamContext {
  const context = inject(DataStreamInjectionKey, null)
  if (!context) throw new Error('useDataStreamContext must be used within DataStreamPage.')
  return context
}
