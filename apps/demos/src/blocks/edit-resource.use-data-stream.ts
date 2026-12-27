import { useLeaveGuard, type UseLeaveGuardReturn } from '@aziontech/ui/use-leave-guard'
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
import type { FieldProblems } from './edit-resource.use-deploy-on-save'

/** A header sent with every record of a standard destination. */
export interface DataStreamHeader {
  /** The header name. */
  name: string
  /** Its value. */
  value: string
}

/** A data stream, as the form edits it. */
export interface DataStreamRecord {
  /** The stream name. */
  name: string
  /** Whether the stream collects records. */
  active: boolean
  /** What the records describe: applications, functions, firewall or activity. */
  source: string
  /** Every workload (all) or the listed ones (filtered). */
  scope: string
  /** The listed workloads, one per line. */
  workloads: string
  /** Whether only a share of the records is collected. */
  sampling: boolean
  /** That share, as a percentage. */
  samplingRate: number
  /** The template that shapes each record; custom edits its own data set. */
  template: string
  /** The name of the custom template. */
  templateName: string
  /** The custom data set, as a JSON object. */
  dataSet: string
  /** Where the records go: standard, kafka, s3 or analytics. */
  connector: string
  /** The address a standard destination posts to. */
  url: string
  /** How the records are written in the body. */
  payloadFormat: string
  /** What separates the records. */
  lineSeparator: string
  /** The headers sent with each request. */
  headers: DataStreamHeader[]
  /** The Kafka servers, separated by commas. */
  bootstrapServers: string
  /** The Kafka topic. */
  topic: string
  /** The storage bucket. */
  bucket: string
  /** The storage region. */
  region: string
  /** The storage access key. */
  accessKey: string
  /** The storage secret key. */
  secretKey: string
  /** The address of the log analytics service. */
  analyticsUrl: string
  /** Its API key. */
  apiKey: string
}

export const blankDataStream = (): DataStreamRecord => ({
  name: '',
  active: false,
  source: '',
  scope: 'all',
  workloads: '',
  sampling: false,
  samplingRate: 0,
  template: '',
  templateName: '',
  dataSet: '',
  connector: '',
  url: '',
  payloadFormat: '',
  lineSeparator: '',
  headers: [],
  bootstrapServers: '',
  topic: '',
  bucket: '',
  region: '',
  accessKey: '',
  secretKey: '',
  analyticsUrl: '',
  apiKey: ''
})

/** A data stream field that holds text. */
export type DataStreamTextField = {
  [K in keyof DataStreamRecord]: DataStreamRecord[K] extends string ? K : never
}[keyof DataStreamRecord]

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
  /** Drops the problem of one destination field and the destination error; the connector also drops the refusal of the field it replaces. */
  onDestinationChange: (id: string) => void
  /** Validates, then hands the stream to the app, which sends one test record and saves. */
  save: (event?: Event) => void
  /** Puts the saved stream back and drops every problem. */
  discard: () => void
  /** The leave guard: warns on reload and drives the leave dialog while the form is dirty. */
  leave: UseLeaveGuardReturn<DataStreamRecord>
}

/** What the page reads from the app and hands back to it. */
export interface DataStreamOptions {
  /** The saved stream the form opens on; left out, every field is empty. */
  stream?: () => DataStreamRecord | undefined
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
  useLeaveGuard(() => form, {
    onDiscard: (baseline) => Object.assign(form, baseline),
    onSave: () => {
      save()
      return settled(saving)
    }
  })

const REFUSED_FIELDS: Record<string, DataStreamTextField> = {
  standard: 'url',
  kafka: 'bootstrapServers',
  s3: 'bucket',
  analytics: 'analyticsUrl'
}

const refuseDestination =
  (
    form: { connector: string },
    errors: FieldProblems,
    destinationError: Ref<string>,
    copy: MaybeRefOrGetter<ResourceCopy>
  ) =>
  (reason: string, focus = true) => {
    const target = REFUSED_FIELDS[form.connector] ?? 'url'
    destinationError.value = toValue(copy).destinationRefused
    errors[target] = { type: 'invalid', message: reason }
    if (!focus) return
    nextTick(() => document.getElementById('destination')?.scrollIntoView({ block: 'start' }))
    focusFirstError(errors)
  }

const copyOf = (record: DataStreamRecord) => JSON.parse(JSON.stringify(record)) as DataStreamRecord

const followSavedStream = (
  saved: () => DataStreamRecord,
  form: DataStreamRecord,
  leave: UseLeaveGuardReturn<DataStreamRecord>
) =>
  watch(
    () => JSON.stringify(saved()),
    () => {
      Object.assign(form, copyOf(saved()))
      leave.commit()
    }
  )

export function provideDataStream(options: DataStreamOptions): DataStreamContext {
  const savedStream = () => options.stream?.() ?? blankDataStream()
  const form = reactive(copyOf(savedStream()))
  const saving = computed(() => options.loading())
  const leave = guardDataStream(form, saving, () => save())
  const errors = reactive<FieldProblems>({})
  const destinationError = ref('')

  const clear = (id: string) => {
    if (errors[id]) delete errors[id]
  }

  const onDestinationChange = (id: string) => {
    clear(id)
    if (id === 'connector') Object.values(REFUSED_FIELDS).forEach(clear)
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
    options.submit(event, copyOf(form))
    await nextTick()
    if (!options.loading()) land()
  }

  followSavedStream(savedStream, form, leave)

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
