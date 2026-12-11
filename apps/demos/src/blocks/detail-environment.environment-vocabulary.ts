import type { StatusIndicatorSeverity } from '@aziontech/ui/status-indicator'

import type { EnvironmentCopy } from './detail-environment.environment-copy'
import type {
  EnvironmentDeploymentStatus,
  EnvironmentDomainStatus,
  EnvironmentSettings
} from './detail-environment.vue'

export const DEPLOYMENT_STATUS: Record<
  EnvironmentDeploymentStatus,
  { severity: StatusIndicatorSeverity; loading: boolean }
> = {
  success: { severity: 'success', loading: false },
  running: { severity: 'info', loading: true },
  pending: { severity: 'neutral', loading: false },
  error: { severity: 'danger', loading: false },
  canceled: { severity: 'neutral', loading: false }
}

export const DOMAIN_STATUS: Record<EnvironmentDomainStatus, StatusIndicatorSeverity> = {
  active: 'success',
  pending: 'warning',
  error: 'danger'
}

const DEPLOYMENT_STATUS_KEYS = {
  success: 'deploymentReady',
  running: 'deploymentBuilding',
  pending: 'deploymentQueued',
  error: 'deploymentFailed',
  canceled: 'deploymentCanceled'
} as const satisfies Record<EnvironmentDeploymentStatus, keyof EnvironmentCopy>

const DOMAIN_STATUS_KEYS = {
  active: 'domainActive',
  pending: 'domainPendingValidation',
  error: 'domainFailed'
} as const satisfies Record<EnvironmentDomainStatus, keyof EnvironmentCopy>

export const deploymentStatusLabel = (copy: EnvironmentCopy, status: EnvironmentDeploymentStatus) =>
  copy[DEPLOYMENT_STATUS_KEYS[status]]

export const domainStatusLabel = (copy: EnvironmentCopy, status: EnvironmentDomainStatus) =>
  copy[DOMAIN_STATUS_KEYS[status]]

interface Term {
  label: string
  meaning: string
}

export const termOptions = <K extends string>(terms: Record<K, Term>) =>
  (Object.keys(terms) as K[]).map((value) => ({
    value,
    label: terms[value].label,
    description: terms[value].meaning
  }))

const IPV4 = /^(25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)(\.(25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)){3}$/

export function isAllowlistEntry(entry: string): boolean {
  const match = /^([^/]+)(?:\/(\d{1,2}))?$/.exec(entry)
  if (!match || !IPV4.test(match[1]!)) return false
  return match[2] === undefined || Number(match[2]) <= 32
}

export const allowlistEntries = (text: string) =>
  text
    .split(/[\s,]+/)
    .map((entry) => entry.trim())
    .filter(Boolean)

export interface EnvironmentSettingsErrors {
  name?: string
  ipAllowlist?: string
  branch?: string
}

export function environmentSettingsErrors(
  values: EnvironmentSettings,
  allowlistOn: boolean,
  takenNames: string[],
  copy: EnvironmentCopy
): EnvironmentSettingsErrors {
  const errors: EnvironmentSettingsErrors = {}
  const name = values.name.trim()
  if (!name) errors.name = copy.errorNameRequired
  else if (takenNames.some((taken) => taken.toLowerCase() === name.toLowerCase()))
    errors.name = copy.errorNameTaken(name)
  const invalid = values.ipAllowlist.filter((entry) => !isAllowlistEntry(entry))
  if (allowlistOn && !values.ipAllowlist.length) errors.ipAllowlist = copy.errorAllowlistEmpty
  else if (invalid.length) errors.ipAllowlist = copy.errorAllowlistInvalid(invalid[0]!)
  if (values.branchTracking && !values.branchTracking.branch.trim())
    errors.branch = copy.errorBranchRequired
  return errors
}
