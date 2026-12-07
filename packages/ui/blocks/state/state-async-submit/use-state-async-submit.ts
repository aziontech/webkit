import { toast } from '@aziontech/ui/toast'
import { computed, type ComputedRef, onBeforeUnmount, onMounted, watch } from 'vue'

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

  const edit = (event: MouseEvent) => {
    toast.dismiss(RUN_TOAST)
    actions.edit(event)
  }

  const redeploy = (event: MouseEvent) => actions.redeploy(event)

  const outcomeActions = [
    { label: 'Edit', onClick: edit },
    { label: 'Redeploy', onClick: redeploy }
  ]

  const reportRunning = () =>
    toast.loading(`Deploying ${REPO.name}…`, {
      description: `${REPO.scope}/${REPO.name}. It keeps running if you leave.`,
      id: RUN_TOAST
    })

  const reportFailure = () => {
    const failed = props.steps.find((step) => step.status === 'error')
    toast.error(`${REPO.name} wasn't deployed.`, {
      description: props.errorSummary || `${failed?.title ?? 'The deploy'} failed.`,
      id: RUN_TOAST,
      duration: 0,
      closable: true,
      actions: outcomeActions
    })
  }

  const reportSuccess = (deployment: AsyncSubmitDeployment) =>
    toast.success(`${REPO.name} is live.`, {
      description: `It is available at ${deployment.domain}.`,
      id: RUN_TOAST,
      closable: true,
      actions: outcomeActions
    })

  const pageInView = () => globalThis.document?.visibilityState !== 'hidden'

  const report = (next: AsyncSubmitStatus) => {
    if (next === 'running') return reportRunning()
    if (next === 'idle') return
    if (pageInView()) return toast.dismiss(RUN_TOAST)
    if (next === 'error') reportFailure()
    else if (props.deployment) reportSuccess(props.deployment)
  }

  onMounted(() => report(status.value))
  watch(status, report)

  onBeforeUnmount(() => toast.dismiss(RUN_TOAST))

  return { status, statusTag, edit, redeploy }
}
