import type { OutcomeIconSeverity } from '@aziontech/ui/outcome-icon'
import type { TagSeverity } from '@aziontech/ui/tag'

import type { DeployProgressDialogStatus } from '../create-deploy-progress-dialog.vue'

/** The status tag of a row. */
export interface DeployStatusMeta {
  /** The tag text. */
  label: string
  /** The tag color. */
  severity: TagSeverity
  /** The work is still in progress. */
  loading?: boolean
}

export const STATUS_TAG: Record<DeployProgressDialogStatus, DeployStatusMeta> = {
  queued: { label: 'Queued', severity: 'neutral' },
  deploying: { label: 'Deploying', severity: 'info', loading: true },
  done: { label: 'Done', severity: 'success' },
  failed: { label: 'Failed', severity: 'danger' }
}

export const MARK: Partial<Record<DeployProgressDialogStatus, OutcomeIconSeverity>> = {
  done: 'success',
  failed: 'danger'
}
