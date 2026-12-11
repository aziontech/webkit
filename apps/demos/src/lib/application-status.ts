import type { StatusIndicatorSeverity } from '@aziontech/ui/status-indicator'

import type { WorkloadDeploymentStatus } from './workloads'

export type ApplicationStatus = WorkloadDeploymentStatus | 'Not deployed'

export interface ApplicationRow {
  id: string
  name: string
  framework: string
  repository: string
  workload: string
  status: ApplicationStatus
  owner: string
  modifiedAt: Date
}

export const APPLICATION_STATUS: Record<
  ApplicationStatus,
  { severity: StatusIndicatorSeverity; loading: boolean }
> = {
  Ready: { severity: 'success', loading: false },
  Building: { severity: 'info', loading: true },
  Queued: { severity: 'warning', loading: false },
  Error: { severity: 'danger', loading: false },
  Draft: { severity: 'neutral', loading: false },
  'Not deployed': { severity: 'neutral', loading: false }
}
