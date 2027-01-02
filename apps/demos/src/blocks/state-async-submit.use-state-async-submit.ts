import { type AsyncRunOutcome, useAsyncRun } from '@aziontech/ui/use-async-run'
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
import {
  asyncSubmitFailureMessage,
  asyncSubmitNaming,
  asyncSubmitRunningMessage,
  asyncSubmitSuccessMessage
} from './state-async-submit.async-submit-messages'
import type { AsyncSubmitProps, AsyncSubmitStatus, AsyncSubmitTag } from './state-async-submit.vue'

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
  /** The page reports the run through the shared run store; false leaves them to the run the app starts in the store. */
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

const failureReason = (text: AsyncSubmitCopy, props: AsyncSubmitRunProps): string => {
  const failed = props.steps.find((step) => step.status === 'error')
  return props.errorSummary || text.toastFailedDescription(failed?.title ?? text.theDeploy)
}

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
      running: asyncSubmitRunningMessage(toValue(copy), naming()),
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
        message: asyncSubmitFailureMessage(text, naming(), failureReason(text, props))
      })
    else if (next === 'success' && deployment)
      settle({
        status: 'succeeded',
        message: asyncSubmitSuccessMessage(text, naming(), deployment.domain)
      })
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
