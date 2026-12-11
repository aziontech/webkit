import { toast } from '@aziontech/ui/toast'
import {
  computed,
  type ComputedRef,
  type MaybeRefOrGetter,
  onBeforeUnmount,
  onMounted,
  toValue,
  watch
} from 'vue'

import type { AsyncSubmitCopy } from './async-submit.async-submit-copy'
import type {
  AsyncSubmitDeployment,
  AsyncSubmitProps,
  AsyncSubmitStatus,
  AsyncSubmitTag
} from './async-submit.vue'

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

/** How the page shares the run's toasts. */
export interface UseStateAsyncSubmitOptions {
  /** The page raises and dismisses the run toast; false hands every toast to a run that outlives the page. */
  toasts?: MaybeRefOrGetter<boolean>
}

/** The run's status and heading tag, and the Edit and Redeploy handlers the page and toasts share. */
export interface UseStateAsyncSubmitReturn {
  status: ComputedRef<AsyncSubmitStatus>
  statusTag: ComputedRef<AsyncSubmitTag>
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

export function useStateAsyncSubmit(
  props: AsyncSubmitRunProps,
  copy: MaybeRefOrGetter<AsyncSubmitCopy>,
  actions: AsyncSubmitRunActions,
  options: UseStateAsyncSubmitOptions = {}
): UseStateAsyncSubmitReturn {
  const ownsToasts = () => toValue(options.toasts) !== false

  const status = computed<AsyncSubmitStatus>(() => runStatusOf(props))

  const statusTag = computed<AsyncSubmitTag>(() => runStatusTag(toValue(copy), status.value))

  const edit = (event: MouseEvent) => {
    if (ownsToasts()) toast.dismiss(RUN_TOAST)
    actions.edit(event)
  }

  const redeploy = (event: MouseEvent) => actions.redeploy(event)

  const outcomeActions = () => [
    { label: toValue(copy).edit, onClick: edit },
    { label: toValue(copy).redeploy, onClick: redeploy }
  ]

  const reportRunning = () =>
    toast.loading(toValue(copy).toastRunning(REPO.name), {
      description: toValue(copy).toastRunningDescription(`${REPO.scope}/${REPO.name}`),
      id: RUN_TOAST
    })

  const reportFailure = () => {
    const text = toValue(copy)
    const failed = props.steps.find((step) => step.status === 'error')
    toast.error(text.toastFailed(REPO.name), {
      description:
        props.errorSummary || text.toastFailedDescription(failed?.title ?? text.theDeploy),
      id: RUN_TOAST,
      duration: 0,
      closable: true,
      actions: outcomeActions()
    })
  }

  const reportSuccess = (deployment: AsyncSubmitDeployment) =>
    toast.success(toValue(copy).toastLive(REPO.name), {
      description: toValue(copy).toastLiveDescription(deployment.domain),
      id: RUN_TOAST,
      closable: true,
      actions: outcomeActions()
    })

  const pageInView = () => globalThis.document?.visibilityState !== 'hidden'

  const report = (next: AsyncSubmitStatus) => {
    if (!ownsToasts()) return
    if (next === 'running') return reportRunning()
    if (next === 'idle') return
    if (pageInView()) return toast.dismiss(RUN_TOAST)
    if (next === 'error') reportFailure()
    else if (props.deployment) reportSuccess(props.deployment)
  }

  onMounted(() => report(status.value))
  watch(status, report)

  onBeforeUnmount(() => {
    if (ownsToasts()) toast.dismiss(RUN_TOAST)
  })

  return { status, statusTag, edit, redeploy }
}
