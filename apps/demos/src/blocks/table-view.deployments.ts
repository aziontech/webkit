import type { TableColumn } from '@aziontech/ui/data-table'
import type { StatusIndicatorSeverity } from '@aziontech/ui/status-indicator'
import type { FilteringProperty } from '@aziontech/ui/use-collection'

import type { TableCopy } from './table-view.table-copy'

/** Where a deployment run stands. */
export type DeploymentStatus = 'Ready' | 'Building' | 'Failed' | 'Queued' | 'Canceled'

/** One run of the deployments list. */
export interface Deployment {
  /** The run id, the row key. */
  id: string
  /** The version the run deployed. */
  version: string
  /** The run serves its project's environment now. */
  current: boolean
  /** Where the run stands. */
  status: DeploymentStatus
  /** How long the run took, empty while it has not finished. */
  duration: string
  /** The project name. */
  project: string
  /** The project id, for its link. */
  projectId: string
  /** The environment the run deployed to. */
  environment: string
  /** Who started the run. */
  author: string
  /** When the run started. */
  deployedAt: Date
}

export const DEPLOYMENT_STATUS: Record<
  DeploymentStatus,
  { severity: StatusIndicatorSeverity; loading: boolean }
> = {
  Ready: { severity: 'success', loading: false },
  Building: { severity: 'info', loading: true },
  Failed: { severity: 'danger', loading: false },
  Queued: { severity: 'neutral', loading: false },
  Canceled: { severity: 'neutral', loading: false }
}

export const deploymentStatusLabel = (copy: TableCopy, status: DeploymentStatus) =>
  ({
    Ready: copy.deploymentReady,
    Building: copy.deploymentBuilding,
    Failed: copy.deploymentFailed,
    Queued: copy.deploymentQueued,
    Canceled: copy.deploymentCanceled
  })[status]

export const promoteBlockedReason = (copy: TableCopy, row: Deployment) => {
  if (row.environment === 'Production') return copy.promoteAlreadyProduction
  return row.status === 'Ready' ? '' : copy.promoteNotReady
}

const authors = ['Jane Doe', 'John Smith', 'Alex Morgan', 'Sam Lee', 'Priya Patel']

export const deploymentPropertiesOf = (copy: TableCopy): FilteringProperty[] => [
  { key: 'version', label: copy.propertyVersion },
  {
    key: 'status',
    label: copy.propertyStatus,
    options: (Object.keys(DEPLOYMENT_STATUS) as DeploymentStatus[]).map((value) => ({
      value,
      label: deploymentStatusLabel(copy, value)
    }))
  },
  { key: 'project', label: copy.propertyProject },
  {
    key: 'environment',
    label: copy.propertyEnvironment,
    options: [{ value: 'Production' }, { value: 'Staging' }, { value: 'Preview' }]
  },
  { key: 'author', label: copy.propertyAuthor, options: authors.map((value) => ({ value })) }
]

export const deploymentColumnsOf = (copy: TableCopy): TableColumn[] => [
  {
    accessorKey: 'version',
    header: copy.columnVersion,
    sortable: true,
    principal: true,
    hideable: false
  },
  { accessorKey: 'id', header: copy.columnId, minWidth: 80 },
  { accessorKey: 'status', header: copy.columnStatus, sortable: true, minWidth: 128 },
  { accessorKey: 'project', header: copy.columnProject, sortable: true, grow: 2 },
  {
    accessorKey: 'environment',
    header: copy.columnEnvironment,
    sortable: true,
    minWidth: 104
  },
  { accessorKey: 'deployedAt', header: copy.columnDeployed, sortable: true, minWidth: 120 },
  { id: 'actions', type: 'action', hideable: false }
]
