import { useAsyncRun } from '@aziontech/ui/use-async-run'
import { computed, type ComputedRef, onBeforeUnmount, onMounted, ref, watch } from 'vue'

import type {
  AsyncSubmitDeployment,
  AsyncSubmitProps,
  AsyncSubmitStatus,
  AsyncSubmitTag
} from './state-async-submit.vue'

export const REPO = { name: 'web-app', scope: 'acme' }

const RUN_TOAST = 'async-submit-run'

/** The page's props once their defaults apply: only `deployment` may be missing. */
export type AsyncSubmitRunProps = Readonly<
  Required<Omit<AsyncSubmitProps, 'deployment'>> & Pick<AsyncSubmitProps, 'deployment'>
>

/** What the page does when Edit or Redeploy is pressed, on the page or in a toast. */
export interface AsyncSubmitRunActions {
  edit: (event: MouseEvent) => void
  redeploy: (event: MouseEvent) => void
}

/** The run's status and heading tag, and the Edit and Redeploy handlers the page and toasts share. */
export interface UseStateAsyncSubmitReturn {
  status: ComputedRef<AsyncSubmitStatus>
  statusTag: ComputedRef<AsyncSubmitTag>
  edit: (event: MouseEvent) => void
  redeploy: (event: MouseEvent) => void
}

function runReporter(
  props: AsyncSubmitRunProps,
  edit: (event: MouseEvent) => void,
  redeploy: (event: MouseEvent) => void
): (next: AsyncSubmitStatus) => void {
  const { startRun, settleRun, getRun } = useAsyncRun()
  const mounted = ref(true)
  const pageInView = () => mounted.value && globalThis.document?.visibilityState !== 'hidden'

  const reportRunning = () =>
    startRun({
      id: RUN_TOAST,
      kind: 'deploy',
      label: REPO.name,
      running: {
        title: `Deploying ${REPO.name}…`,
        description: `${REPO.scope}/${REPO.name}. It keeps running if you leave.`
      },
      reportsInline: pageInView,
      onEdit: () => edit(new MouseEvent('click')),
      onRestart: () => redeploy(new MouseEvent('click'))
    })

  const reportFailure = () => {
    const failed = props.steps.find((step) => step.status === 'error')
    settleRun(RUN_TOAST, {
      status: 'failed',
      error: props.error,
      message: {
        title: `${REPO.name} wasn't deployed.`,
        description: props.errorSummary || `${failed?.title ?? 'The deploy'} failed.`
      }
    })
  }

  const reportSuccess = (deployment: AsyncSubmitDeployment) =>
    settleRun(RUN_TOAST, {
      status: 'succeeded',
      message: {
        title: `${REPO.name} is live.`,
        description: `It is available at ${deployment.domain}.`
      }
    })

  const settle = (outcome: () => void) => {
    if (getRun(RUN_TOAST)?.status !== 'running') reportRunning()
    outcome()
  }

  const report = (next: AsyncSubmitStatus) => {
    const { deployment } = props
    if (next === 'running') reportRunning()
    else if (next === 'error') settle(reportFailure)
    else if (next === 'success' && deployment) settle(() => reportSuccess(deployment))
  }

  onBeforeUnmount(() => {
    mounted.value = false
  })

  return report
}

export function useStateAsyncSubmit(
  props: AsyncSubmitRunProps,
  actions: AsyncSubmitRunActions
): UseStateAsyncSubmitReturn {
  const status = computed<AsyncSubmitStatus>(() => {
    if (props.loading) return 'running'
    if (props.error) return 'error'
    if (props.deployment) return 'success'
    return 'idle'
  })

  const statusTag = computed<AsyncSubmitTag>(() => {
    if (status.value === 'running') return { label: 'Deploying', severity: 'info' }
    if (status.value === 'error') return { label: 'Failed', severity: 'danger' }
    if (status.value === 'success') return { label: 'Deployed', severity: 'success' }
    return { label: 'Idle', severity: 'neutral' }
  })

  const edit = (event: MouseEvent) => actions.edit(event)
  const redeploy = (event: MouseEvent) => actions.redeploy(event)

  const report = runReporter(props, edit, redeploy)

  onMounted(() => report(status.value))
  watch(status, report)

  return { status, statusTag, edit, redeploy }
}
