import { computed, type ComputedRef, type Ref, shallowRef } from 'vue'

import {
  toast,
  type ToastAction
} from '../../components/feedback/toast/composables/use-toast-store'
import * as en from '../../locales/en'
import { useTranslate } from '../use-translate'

/** What a run does; a `deploy` restarts as Redeploy, everything else as Try again. */
export type AsyncRunKind = 'deploy' | 'build' | 'purge' | 'provision' | 'import' | 'task'

/** Where a run stands. */
export type AsyncRunStatus = 'running' | 'succeeded' | 'failed'

/** The title and description of a run toast. */
export interface AsyncRunMessage {
  /** The toast title: `Deploying storefront…`, `storefront is live.`. */
  title: string
  /** The line under the title. */
  description?: string
}

/** How a run is started and reported. */
export interface AsyncRunOptions {
  /** One toast per id: a restart and a second start with the same id update the same toast. Generated when left out. */
  id?: string
  /** What the run does; picks the restart label (Redeploy for a deploy, Try again otherwise). */
  kind?: AsyncRunKind
  /** The resource the run acts on, as people read it: `storefront`. Feeds the default toasts. */
  label: string
  /** The progress toast; defaults to `Deploying storefront…` (or Running for another kind). */
  running?: AsyncRunMessage
  /** The success toast, or a function of the value `work` resolved with. */
  success?: AsyncRunMessage | ((result: unknown) => AsyncRunMessage)
  /** The failure toast, from the error `work` rejected with. */
  failure?: (error: unknown) => AsyncRunMessage
  /** Where Edit goes, through the router given to `installAsyncRuns`. */
  href?: string
  /** What Edit does; wins over `href`. Without both, the outcome toast has no Edit. */
  onEdit?: () => void
  /** What Redeploy or Try again does; defaults to running `work` again under the same id. */
  onRestart?: () => void
  /** True while the page that started the run shows its outcome inline: the outcome toast is dismissed instead of raised. */
  reportsInline?: () => boolean
}

/** One run in the store. */
export interface AsyncRun {
  /** The id of the run and of its toast. */
  id: string
  /** What the run does. */
  kind: AsyncRunKind
  /** The resource the run acts on. */
  label: string
  /** Where it stands. */
  status: AsyncRunStatus
  /** The failure message, once failed. */
  error?: string
  /** Where Edit goes. */
  href?: string
  /** How many times this id has run, from 1. */
  attempt: number
  /** When the current attempt started, in epoch milliseconds. */
  startedAt: number
  /** When it ended, in epoch milliseconds. */
  endedAt?: number
}

/** How a run ended, for `settleRun` when the app reports a run it drives itself. */
export interface AsyncRunOutcome {
  /** Succeeded or failed. */
  status: Exclude<AsyncRunStatus, 'running'>
  /** The failure message. */
  error?: string
  /** The outcome toast; the run's `success` or `failure` message when left out. */
  message?: AsyncRunMessage
}

/** A router (or any object) that can open a path; vue-router's `Router` fits. */
export interface AsyncRunNavigator {
  /** Opens the path Edit points at. */
  push(to: string): unknown
}

/** What `useAsyncRun` returns. */
export interface UseAsyncRunReturn {
  /** Every run since the app started, newest last; it outlives the page. */
  runs: Readonly<Ref<readonly AsyncRun[]>>
  /** The runs still in flight. */
  running: ComputedRef<readonly AsyncRun[]>
  /** Starts a run of `work`, or reports one the app drives (no `work`, then `settleRun`). */
  startRun: (options: AsyncRunOptions, work?: () => Promise<unknown>) => AsyncRun
  /** Ends a run started without `work`. */
  settleRun: (id: string, outcome: AsyncRunOutcome) => void
  /** Runs it again under the same id and toast. */
  restartRun: (id: string) => void
  /** Reads one run. */
  getRun: (id: string) => AsyncRun | undefined
}

type Translate = ReturnType<typeof useTranslate>['t']

interface RunEntry {
  run: AsyncRun
  options: AsyncRunOptions
  work?: () => Promise<unknown>
  t: Translate
}

const entries = new Map<string, RunEntry>()
const runsList = shallowRef<readonly AsyncRun[]>([])
let navigator: AsyncRunNavigator | null = null
let sequence = 0

const publish = () => {
  runsList.value = [...entries.values()].map((entry) => ({ ...entry.run }))
}

const failureText = (error: unknown) =>
  error instanceof Error ? error.message : typeof error === 'string' ? error : undefined

const runningMessage = (entry: RunEntry): AsyncRunMessage =>
  entry.options.running ?? {
    title: entry.t(entry.run.kind === 'deploy' ? 'asyncRun.deploying' : 'asyncRun.running', {
      label: entry.run.label
    }),
    description: entry.t('asyncRun.keepsRunning')
  }

const outcomeMessage = (entry: RunEntry, outcome: AsyncRunOutcome, value: unknown) => {
  if (outcome.message) return outcome.message
  const { options, run, t } = entry
  if (outcome.status === 'succeeded') {
    if (typeof options.success === 'function') return options.success(value)
    const key = run.kind === 'deploy' ? 'asyncRun.deployed' : 'asyncRun.succeeded'
    return options.success ?? { title: t(key, { label: run.label }) }
  }
  if (options.failure) return options.failure(value)
  const key = run.kind === 'deploy' ? 'asyncRun.deployFailed' : 'asyncRun.failed'
  return { title: t(key, { label: run.label }), description: run.error }
}

const outcomeActions = (entry: RunEntry): ToastAction[] => {
  const { options, run, t } = entry
  const actions: ToastAction[] = []
  const href = options.href
  const edit = options.onEdit ?? (href ? () => navigator?.push(href) : null)
  if (edit) {
    actions.push({
      label: t('asyncRun.edit'),
      onClick: () => {
        toast.dismiss(run.id)
        edit()
      }
    })
  }
  if (options.onRestart || entry.work) {
    actions.push({
      label: t(run.kind === 'deploy' ? 'asyncRun.redeploy' : 'asyncRun.retry'),
      onClick: () => restart(run.id)
    })
  }
  return actions
}

const report = (entry: RunEntry, outcome: AsyncRunOutcome, value?: unknown) => {
  const { run } = entry
  if (run.status !== 'running') return
  Object.assign(run, { status: outcome.status, error: outcome.error, endedAt: Date.now() })
  publish()
  if (entry.options.reportsInline?.()) {
    toast.dismiss(run.id)
    return
  }
  const message = outcomeMessage(entry, outcome, value)
  const shared = { id: run.id, description: message.description, closable: true }
  if (outcome.status === 'succeeded') {
    toast.success(message.title, { ...shared, actions: outcomeActions(entry) })
  } else {
    toast.error(message.title, { ...shared, duration: 0, actions: outcomeActions(entry) })
  }
}

const raiseProgress = (entry: RunEntry) => {
  if (entry.options.reportsInline?.()) {
    toast.dismiss(entry.run.id)
    return
  }
  const progress = runningMessage(entry)
  toast.loading(progress.title, { id: entry.run.id, description: progress.description })
}

const launch = (entry: RunEntry) => {
  const { run } = entry
  const attempt = run.attempt + 1
  Object.assign(run, { status: 'running', attempt, error: undefined, startedAt: Date.now() })
  run.endedAt = undefined
  publish()
  raiseProgress(entry)
  if (!entry.work) return
  entry.work().then(
    (value) => {
      if (run.attempt === attempt) report(entry, { status: 'succeeded' }, value)
    },
    (error: unknown) => {
      if (run.attempt === attempt) {
        report(entry, { status: 'failed', error: failureText(error) }, error)
      }
    }
  )
}

function restart(id: string) {
  const entry = entries.get(id)
  if (!entry) return
  if (entry.options.onRestart) entry.options.onRestart()
  else if (entry.work) launch(entry)
}

const start = (t: Translate, options: AsyncRunOptions, work?: () => Promise<unknown>) => {
  const id = options.id ?? `run-${Date.now()}-${++sequence}`
  const existing = entries.get(id)
  if (existing && existing.run.status === 'running' && !work) {
    existing.options = options
    raiseProgress(existing)
    return { ...existing.run }
  }
  const run: AsyncRun = existing?.run ?? {
    id,
    kind: options.kind ?? 'task',
    label: options.label,
    status: 'running',
    href: options.href,
    attempt: 0,
    startedAt: Date.now()
  }
  Object.assign(run, { kind: options.kind ?? 'task', label: options.label, href: options.href })
  const entry: RunEntry = { run, options, work, t }
  entries.set(id, entry)
  launch(entry)
  return { ...run }
}

export function installAsyncRuns(router: AsyncRunNavigator): () => void {
  navigator = router
  return () => {
    if (navigator === router) navigator = null
  }
}

export function useAsyncRun(): UseAsyncRunReturn {
  const { t } = useTranslate({ asyncRun: en.asyncRun })
  return {
    runs: computed(() => runsList.value),
    running: computed(() => runsList.value.filter((run) => run.status === 'running')),
    startRun: (options, work) => start(t, options, work),
    settleRun: (id, outcome) => {
      const entry = entries.get(id)
      if (entry) report(entry, outcome)
    },
    restartRun: restart,
    getRun: (id) => runsList.value.find((run) => run.id === id)
  }
}
