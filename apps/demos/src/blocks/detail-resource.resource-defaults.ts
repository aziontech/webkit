import type { FlowDiagramEdgeData } from '@aziontech/ui/flow-diagram-root'
import type { StatusIndicatorSeverity } from '@aziontech/ui/status-indicator'
import type { TagSeverity, TagVariant } from '@aziontech/ui/tag'

import type { ResourceCopy } from './detail-resource.resource-copy'

export const BUILD_COMMAND_DEFAULTS = {
  buildCommand: 'platform build',
  deployCommand: 'platform deploy --local'
}

export const BUILD_SETTINGS_DEFAULTS = {
  productionBranch: 'main',
  productionBranchMatch: 'is' as const,
  previewBranch: 'develop',
  previewBranchMatch: 'is' as const,
  buildCommand: '',
  buildCommandOverride: false,
  deployCommand: '',
  deployCommandOverride: false
}

export const SERVICE_EDGES: FlowDiagramEdgeData[] = [
  { from: 'domains', to: 'service' },
  { from: 'service', to: 'policy' },
  { from: 'policy', to: 'resource' },
  { from: 'policy', to: 'errorPage' },
  { from: 'resource', to: 'origin' },
  { from: 'origin', to: 'storage' }
]

export const APPLICATION_EDGES: FlowDiagramEdgeData[] = [
  { from: 'domain', to: 'workload' },
  { from: 'workload', to: 'firewall' },
  { from: 'firewall', to: 'application' },
  { from: 'application', to: 'function' }
]

export const DEPLOYMENT_SEVERITY: Record<string, StatusIndicatorSeverity> = {
  Live: 'success',
  Ready: 'success',
  Error: 'danger',
  Failed: 'danger',
  Building: 'info'
}

export const resourceVersionStatesOf = (
  copy: Pick<ResourceCopy, 'deployed' | 'ready' | 'archived'>
): Record<string, { label: string; severity?: TagSeverity; variant?: TagVariant }> => ({
  active: { label: copy.deployed, variant: 'primary' },
  ready: { label: copy.ready, severity: 'success' },
  archived: { label: copy.archived, severity: 'neutral' }
})
