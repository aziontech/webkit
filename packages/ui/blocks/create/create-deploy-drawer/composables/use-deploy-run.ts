import { toast } from '@aziontech/ui/toast'
import { onScopeDispose, type Ref, ref, watch } from 'vue'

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
  /** The id of the run toast. */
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
  const deployed = ref<DeployDrawerValues | null>(null)
  let attempts = 0
  let disposed = false

  watch(open, (isOpen) => {
    if (!isOpen) defaults.value = initialValues
  })

  const edit = () => {
    toast.dismiss(toastId)
    if (deployed.value) defaults.value = deployed.value
    open.value = true
  }

  const startRun = async () => {
    const values = deployed.value
    if (!values) return
    attempts += 1
    const attempt = attempts
    const actions = [
      { label: copy.toastEdit, onClick: edit },
      { label: copy.toastRedeploy, onClick: () => void startRun() }
    ]
    const loading = options.start(values)
    toast.loading(loading.title, { id: toastId, description: loading.description })
    let outcome: DeployRunOutcome
    try {
      outcome = await options.request(values, attempt)
    } catch (error) {
      outcome = {
        status: 'error',
        title: copy.toastFailed,
        description: error instanceof Error ? error.message : ''
      }
    }
    if (disposed || attempt !== attempts) return
    toast[outcome.status](outcome.title, {
      id: toastId,
      description: outcome.description,
      duration: 0,
      closable: true,
      actions
    })
  }

  const onSubmit = (_event: Event, values: DeployDrawerValues) => {
    deployed.value = values
    void startRun()
  }

  onScopeDispose(() => {
    disposed = true
    toast.dismiss(toastId)
  })

  return { onSubmit }
}
