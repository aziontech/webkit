import { useAsyncRun } from '@aziontech/ui/use-async-run'
import { type Ref, ref, watch } from 'vue'

import { DEPLOY_DRAWER_COPY, type DeployDrawerCopy } from '../lib/deploy-drawer-copy'
import type { DeployDrawerValues } from '../types'

/** How a deploy run ends, raised in the run toast. */
export interface DeployRunOutcome {
  /** Whether the run went live or failed. */
  status: 'success' | 'error'
  /** The toast title. */
  title: string
  /** The toast description. */
  description: string
}

/** Options of `useDeployRun`. */
export interface UseDeployRunOptions {
  /** The id of the run and of its toast in the package run store. */
  toastId: string
  /** Whether the drawer is open; Edit reopens it. */
  open: Ref<boolean>
  /** The values the drawer opens with; Edit reopens it on the deployed ones. */
  defaults: Ref<Partial<DeployDrawerValues>>
  /** The values the drawer opens with when it closes. */
  initialValues: Partial<DeployDrawerValues>
  /** The loading toast of a run that starts. */
  start: (values: DeployDrawerValues) => { title: string; description: string }
  /** The app's deploy request; resolves with how the run ended. attempt counts the runs, from 1. */
  request: (values: DeployDrawerValues, attempt: number) => Promise<DeployRunOutcome>
  /** Copy that replaces the English defaults, key by key. */
  labels?: Partial<DeployDrawerCopy>
}

/** What `useDeployRun` returns. */
export interface UseDeployRunReturn {
  /** Starts a run with the submitted values. */
  onSubmit: (event: Event, values: DeployDrawerValues) => void
}

export function useDeployRun(options: UseDeployRunOptions): UseDeployRunReturn {
  const { toastId, open, defaults, initialValues } = options
  const copy: DeployDrawerCopy = { ...DEPLOY_DRAWER_COPY, ...options.labels }
  const { startRun } = useAsyncRun()
  const deployed = ref<DeployDrawerValues | null>(null)
  let attempts = 0
  let outcome: DeployRunOutcome | null = null

  watch(open, (isOpen) => {
    if (!isOpen) defaults.value = initialValues
  })

  const edit = () => {
    if (deployed.value) defaults.value = deployed.value
    open.value = true
  }

  const request = (values: DeployDrawerValues) => async () => {
    attempts += 1
    outcome = null
    outcome = await options.request(values, attempts)
    if (outcome.status === 'error') throw new Error(outcome.description)
  }

  const failure = (error: unknown) =>
    outcome?.status === 'error'
      ? outcome
      : {
          title: copy.toastFailed,
          description: error instanceof Error ? error.message : ''
        }

  const onSubmit = (_event: Event, values: DeployDrawerValues) => {
    deployed.value = values
    const running = options.start(values)
    startRun(
      {
        id: toastId,
        kind: 'deploy',
        label: running.title,
        running,
        success: () => outcome ?? running,
        failure,
        onEdit: edit
      },
      request(values)
    )
  }

  return { onSubmit }
}
