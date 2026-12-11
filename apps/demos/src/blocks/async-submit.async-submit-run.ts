import { toast } from '@aziontech/ui/toast'
import { type MaybeRefOrGetter, reactive, readonly, toValue } from 'vue'

import { ASYNC_SUBMIT_COPY, type AsyncSubmitCopy } from './async-submit.async-submit-copy'
import { REPO } from './async-submit.use-state-async-submit'
import type { AsyncSubmitLabels } from './async-submit.vue'

/** How a run ends. */
export type AsyncSubmitRunOutcome = 'success' | 'error'

/** Where a run stands. */
export type AsyncSubmitRunStatus = 'idle' | 'running' | 'success' | 'error'

/** The service a run deploys and the page names. */
export interface AsyncSubmitService {
  /** The service name the heading and the toasts show. */
  name: string
  /** The owner the source path starts with; acme when left out. */
  scope?: string
}

/** The service a run deploys. */
export interface AsyncSubmitRunSubject extends AsyncSubmitService {
  /** The app's id for the service, handed back to onEdit and onLive. */
  id: string
  /** The address the service answers on once it is live. */
  domain: string
}

/** The run's state: read it, drive it through start. */
export interface AsyncSubmitRunState {
  /** Where the run stands. */
  status: AsyncSubmitRunStatus
  /** The service the last run deployed, or null before the first run. */
  subject: AsyncSubmitRunSubject | null
}

/** What the run reads and calls back. */
export interface AsyncSubmitRunOptions {
  /** Copy that replaces the English defaults, key by key. */
  labels?: MaybeRefOrGetter<AsyncSubmitLabels>
  /** The one toast id the run raises, so each state replaces the last. */
  toastId?: string
  /** How long the run waits before it asks for the outcome, in milliseconds. */
  durationMs?: number
  /** How the run ended: the server's answer, or a fixed choice in a prototype. */
  outcome: (
    subject: AsyncSubmitRunSubject
  ) => AsyncSubmitRunOutcome | Promise<AsyncSubmitRunOutcome>
  /** One line for the failure toast; left empty, the toast says the deploy failed. */
  errorSummary?: MaybeRefOrGetter<string>
  /** Called by Edit, on the page or in a toast, after the toast closes. */
  onEdit?: (subject: AsyncSubmitRunSubject) => void
  /** Called once the run is live, before the success toast shows. */
  onLive?: (subject: AsyncSubmitRunSubject) => void
}

/** A run that outlives the page that started it. */
export interface AsyncSubmitRun {
  /** The run's state, read-only. */
  run: Readonly<AsyncSubmitRunState>
  /** Where the run stands for one service: idle when the last run deployed another. */
  statusOf: (id: string) => AsyncSubmitRunStatus
  /** Starts a run of the service, or a redeploy of the last one when left out. */
  start: (subject?: AsyncSubmitRunSubject) => void
  /** Closes the run toast and calls onEdit. */
  edit: () => void
  /** Closes the run toast; the run goes on. */
  dismiss: () => void
}

export function asyncSubmitServiceLabels(
  service: AsyncSubmitService,
  labels: AsyncSubmitLabels = {}
): AsyncSubmitLabels {
  const text: AsyncSubmitCopy = { ...ASYNC_SUBMIT_COPY, ...labels }
  const path = `${service.scope ?? REPO.scope}/${service.name}`
  return {
    ...labels,
    title: () => text.title(service.name),
    description: () => text.description(path),
    emptyDescription: () => text.emptyDescription(service.name),
    live: (...args: Parameters<AsyncSubmitCopy['live']>) =>
      text.live(service.name, args[1], args[2]),
    toastRunning: () => text.toastRunning(service.name),
    toastRunningDescription: () => text.toastRunningDescription(path),
    toastFailed: () => text.toastFailed(service.name),
    toastLive: () => text.toastLive(service.name)
  }
}

interface OutcomeToast {
  toastId: string
  text: AsyncSubmitCopy
  errorSummary: string | undefined
  actions: { label: string; onClick: () => void }[]
}

function showOutcome(
  outcome: AsyncSubmitRunOutcome,
  subject: AsyncSubmitRunSubject,
  { toastId, text, errorSummary, actions }: OutcomeToast
) {
  if (outcome === 'error') {
    toast.error(text.toastFailed(subject.name), {
      id: toastId,
      description: errorSummary || text.toastFailedDescription(text.theDeploy),
      duration: 0,
      closable: true,
      actions
    })
    return
  }
  toast.success(text.toastLive(subject.name), {
    id: toastId,
    description: text.toastLiveDescription(subject.domain),
    closable: true,
    actions
  })
}

export function createAsyncSubmitRun(options: AsyncSubmitRunOptions): AsyncSubmitRun {
  const toastId = options.toastId ?? 'async-submit-run'
  const durationMs = options.durationMs ?? 6000
  const state = reactive<AsyncSubmitRunState>({ status: 'idle', subject: null })
  let timer: ReturnType<typeof setTimeout> | undefined
  let attempt = 0

  const copy = (): AsyncSubmitCopy => ({ ...ASYNC_SUBMIT_COPY, ...toValue(options.labels) })

  const dismiss = () => toast.dismiss(toastId)

  const edit = () => {
    dismiss()
    if (state.subject) options.onEdit?.(state.subject)
  }

  const outcomeActions = () => [
    { label: copy().edit, onClick: edit },
    { label: copy().redeploy, onClick: () => start() }
  ]

  const finish = async (run: number, subject: AsyncSubmitRunSubject) => {
    let outcome: AsyncSubmitRunOutcome
    try {
      outcome = await options.outcome(subject)
    } catch {
      outcome = 'error'
    }
    if (run !== attempt) return
    state.status = outcome
    if (outcome === 'success') options.onLive?.(subject)
    showOutcome(outcome, subject, {
      toastId,
      text: copy(),
      errorSummary: toValue(options.errorSummary),
      actions: outcomeActions()
    })
  }

  function start(subject?: AsyncSubmitRunSubject) {
    if (subject) state.subject = { ...subject }
    const current = state.subject
    if (!current) return
    clearTimeout(timer)
    attempt += 1
    const run = attempt
    const text = copy()
    state.status = 'running'
    toast.loading(text.toastRunning(current.name), {
      id: toastId,
      description: text.toastRunningDescription(`${current.scope ?? REPO.scope}/${current.name}`)
    })
    timer = setTimeout(() => void finish(run, current), durationMs)
  }

  const statusOf = (id: string): AsyncSubmitRunStatus =>
    state.subject?.id === id ? state.status : 'idle'

  return { run: readonly(state), statusOf, start, edit, dismiss }
}
