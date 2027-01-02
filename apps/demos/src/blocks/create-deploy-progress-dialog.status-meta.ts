import type { OutcomeIconSeverity } from '@aziontech/ui/outcome-icon'
import type { StatusIndicatorSeverity } from '@aziontech/ui/status-indicator'

import type { DeployProgressDialogCopy } from './create-deploy-progress-dialog.deploy-progress-dialog-copy'
import type { DeployProgressDialogStatus } from './create-deploy-progress-dialog.vue'

/** The status indicator of a row. */
export interface DeployStatusMeta {
  /** The status text. */
  label: string
  /** The dot color. */
  severity: StatusIndicatorSeverity
  /** The work is still in progress: the dot turns to a spinner. */
  loading?: boolean
}

export const statusMeta = (
  copy: DeployProgressDialogCopy
): Record<DeployProgressDialogStatus, DeployStatusMeta> => ({
  queued: { label: copy.statusQueued, severity: 'neutral' },
  deploying: { label: copy.statusDeploying, severity: 'info', loading: true },
  done: { label: copy.statusDone, severity: 'success' },
  failed: { label: copy.statusFailed, severity: 'danger' }
})

export const MARK: Partial<Record<DeployProgressDialogStatus, OutcomeIconSeverity>> = {
  done: 'success',
  failed: 'danger'
}
