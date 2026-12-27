import {
  type AsyncRunMessage,
  type AsyncRunOutcome,
  useAsyncRun
} from '@aziontech/ui/use-async-run'
import {
  computed,
  type ComputedRef,
  type MaybeRefOrGetter,
  onBeforeUnmount,
  onMounted,
  ref,
  toValue,
  watch
} from 'vue'

import type { AsyncSubmitCopy } from './state-async-submit.async-submit-copy'
import type { AsyncSubmitService } from './state-async-submit.async-submit-run'
import type {
  AsyncSubmitDeployment,
  AsyncSubmitProps,
  AsyncSubmitStatus,
  AsyncSubmitTag
} from './state-async-submit.vue'

const RUN_TOAST = 'async-submit-run'

/** The page's props once their defaults apply: only `deployment` and `service` may be missing. */
export type AsyncSubmitRunProps = Readonly<
  Required<Omit<AsyncSubmitProps, 'deployment' | 'service'>> &
    Pick<AsyncSubmitProps, 'deployment' | 'service'>
>

/** What the page does when Edit or Redeploy is pressed, on the page or in a toast. */
export interface AsyncSubmitRunActions {
  edit: (event: MouseEvent) => void
  redeploy: (event: MouseEvent) => void
}

/** How the page shares the run's toasts. */
export interface UseStateAsyncSubmitOptions {
  /** The page reports the run through the shared run store; false hands every toast to a run that outlives the page. */
  toasts?: MaybeRefOrGetter<boolean>
}

/** The run's status and heading tag, and the Edit and Redeploy handlers the page and toasts share. */
export interface UseStateAsyncSubmitReturn {
  status: ComputedRef<AsyncSubmitStatus>
  statusTag: ComputedRef<AsyncSubmitTag>
  edit: (event: MouseEvent) => void
  redeploy: (event: MouseEvent) => void
}

interface RunReporterContext {
  props: AsyncSubmitRunProps
  copy: MaybeRefOrGetter<AsyncSubmitCopy>
  edit: (event: MouseEvent) => void
  redeploy: (event: MouseEvent) => void
}

const runStatusOf = (props: AsyncSubmitRunProps): AsyncSubmitStatus => {
  if (props.loading) return 'running'
  if (props.error) return 'error'
  if (props.deployment) return 'success'
  return 'idle'
}

const runStatusTag = (text: AsyncSubmitCopy, status: AsyncSubmitStatus): AsyncSubmitTag => {
  if (status === 'running') return { label: text.statusDeploying, severity: 'info' }
  if (status === 'error') return { label: text.statusFailed, severity: 'danger' }
  if (status === 'success') return { label: text.statusDeployed, severity: 'success' }
  return { label: text.statusIdle, severity: 'neutral' }
}

/** The service's name and source path as the copy reads them, and the text of a sentence that may open with the name. */
export interface AsyncSubmitNaming {
  name: string
  path: string
  sentence: (text: string) => string
}

export function asyncSubmitNaming(
  service: AsyncSubmitService | undefined,
  text: AsyncSubmitCopy
): AsyncSubmitNaming {
  if (!service)
    return {
      name: text.unnamedService,
      path: text.unnamedService,
      sentence: (line) =>
        line.startsWith(text.unnamedService) ? line.charAt(0).toUpperCase() + line.slice(1) : line
    }
  return {
    name: service.name,
    path: service.scope ? `${service.scope}/${service.name}` : service.name,
    sentence: (line) => line
  }
}

const runningMessage = (text: AsyncSubmitCopy, naming: AsyncSubmitNaming): AsyncRunMessage => ({
  title: naming.sentence(text.toastRunning(naming.name)),
  description: naming.sentence(text.toastRunningDescription(naming.path))
})

const failureMessage = (
  text: AsyncSubmitCopy,
  props: AsyncSubmitRunProps,
  naming: AsyncSubmitNaming
): AsyncRunMessage => {
  const failed = props.steps.find((step) => step.status === 'error')
  return {
    title: naming.sentence(text.toastFailed(naming.name)),
    description: props.errorSummary || text.toastFailedDescription(failed?.title ?? text.theDeploy)
  }
}

const successMessage = (
  text: AsyncSubmitCopy,
  deployment: AsyncSubmitDeployment,
  naming: AsyncSubmitNaming
): AsyncRunMessage => ({
  title: naming.sentence(text.toastLive(naming.name)),
  description: text.toastLiveDescription(deployment.domain)
})

function runReporter({
  props,
  copy,
  edit,
  redeploy
}: RunReporterContext): (next: AsyncSubmitStatus) => void {
  const { startRun, settleRun, getRun } = useAsyncRun()
  const mounted = ref(true)
  const pageInView = () => mounted.value && globalThis.document?.visibilityState !== 'hidden'

  const naming = () => asyncSubmitNaming(props.service, toValue(copy))

  const reportRunning = () =>
    startRun({
      id: RUN_TOAST,
      kind: 'deploy',
      label: naming().name,
      running: runningMessage(toValue(copy), naming()),
      reportsInline: pageInView,
      onEdit: () => edit(new MouseEvent('click')),
      onRestart: () => redeploy(new MouseEvent('click'))
    })

  const settle = (outcome: AsyncRunOutcome) => {
    if (getRun(RUN_TOAST)?.status !== 'running') reportRunning()
    settleRun(RUN_TOAST, outcome)
  }

  onBeforeUnmount(() => {
    mounted.value = false
  })

  return (next: AsyncSubmitStatus) => {
    const text = toValue(copy)
    const { deployment } = props
    if (next === 'running') reportRunning()
    else if (next === 'error')
      settle({
        status: 'failed',
        error: props.error,
        message: failureMessage(text, props, naming())
      })
    else if (next === 'success' && deployment)
      settle({ status: 'succeeded', message: successMessage(text, deployment, naming()) })
  }
}

export function useStateAsyncSubmit(
  props: AsyncSubmitRunProps,
  copy: MaybeRefOrGetter<AsyncSubmitCopy>,
  actions: AsyncSubmitRunActions,
  options: UseStateAsyncSubmitOptions = {}
): UseStateAsyncSubmitReturn {
  const status = computed<AsyncSubmitStatus>(() => runStatusOf(props))

  const statusTag = computed<AsyncSubmitTag>(() => runStatusTag(toValue(copy), status.value))

  const edit = (event: MouseEvent) => actions.edit(event)
  const redeploy = (event: MouseEvent) => actions.redeploy(event)

  const report = runReporter({ props, copy, edit, redeploy })
  const reportOwned = (next: AsyncSubmitStatus) => {
    if (toValue(options.toasts) !== false) report(next)
  }

  onMounted(() => reportOwned(status.value))
  watch(status, reportOwned)

  return { status, statusTag, edit, redeploy }
}
