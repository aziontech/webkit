import { useAsyncRun } from '@aziontech/ui/use-async-run'
import { type Ref, ref, watch } from 'vue'

import type { DeployDrawerValues } from '../types'

const RUN_MS = 3200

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
  /** How the run ends; attempt counts the runs, from 1. */
  finish: (values: DeployDrawerValues, attempt: number) => DeployRunOutcome
}

/** What `useDeployRun` returns. */
export interface UseDeployRunReturn {
  /** Starts a run with the submitted values. */
  onSubmit: (event: Event, values: DeployDrawerValues) => void
}

export function useDeployRun(options: UseDeployRunOptions): UseDeployRunReturn {
  const { toastId, open, defaults, initialValues } = options
  const { startRun } = useAsyncRun()
  const deployed = ref<DeployDrawerValues | null>(null)
  let attempts = 0
  let outcome: DeployRunOutcome = { status: 'success', title: '', description: '' }

  watch(open, (isOpen) => {
    if (!isOpen) defaults.value = initialValues
  })

  const edit = () => {
    if (deployed.value) defaults.value = deployed.value
    open.value = true
  }

  const sampleServer = (values: DeployDrawerValues) => () =>
    new Promise<void>((resolve, reject) => {
      attempts += 1
      const attempt = attempts
      setTimeout(() => {
        outcome = options.finish(values, attempt)
        if (outcome.status === 'success') resolve()
        else reject(new Error(outcome.description))
      }, RUN_MS)
    })

  const onSubmit = (_event: Event, values: DeployDrawerValues) => {
    deployed.value = values
    const running = options.start(values)
    startRun(
      {
        id: toastId,
        kind: 'deploy',
        label: running.title,
        running,
        success: () => outcome,
        failure: () => outcome,
        onEdit: edit
      },
      sampleServer(values)
    )
  }

  return { onSubmit }
}
