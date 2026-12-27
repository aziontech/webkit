import type { FlowDiagramEdgeData } from '@aziontech/ui/flow-diagram-root'
import type { StatusIndicatorSeverity } from '@aziontech/ui/status-indicator'
import type { TagSeverity, TagVariant } from '@aziontech/ui/tag'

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

export const RESOURCE_VERSION_STATES: Record<
  string,
  { label: string; severity?: TagSeverity; variant?: TagVariant }
> = {
  active: { label: 'Deployed', variant: 'primary' },
  ready: { label: 'Ready', severity: 'success' },
  archived: { label: 'Archived', severity: 'neutral' }
}
