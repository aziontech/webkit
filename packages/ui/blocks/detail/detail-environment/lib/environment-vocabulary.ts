import type { StatusIndicatorSeverity } from '@aziontech/ui/status-indicator'

import type {
  EnvironmentBranchMode,
  EnvironmentDeploymentPolicy,
  EnvironmentDeploymentStatus,
  EnvironmentDomainStatus,
  EnvironmentRobotsPolicy,
  EnvironmentSettings
} from '../detail-environment.vue'

interface Term {
  label: string
  meaning: string
}

export const POLICY: Record<EnvironmentDeploymentPolicy, Term> = {
  single_version: {
    label: 'Single',
    meaning: 'One version serves the environment. Deploying replaces what is live.'
  },
  versioned_urls: {
    label: 'Versioned',
    meaning: 'Each version keeps its own URL, so several are reachable at once.'
  }
}

export const ROBOTS: Record<EnvironmentRobotsPolicy, Term> = {
  preserve_origin: {
    label: 'Preserve origin',
    meaning: 'Serves the robots.txt the resource returns.'
  },
  index: {
    label: 'Index',
    meaning: 'The edge answers with a robots.txt that allows indexing. The origin is not reached.'
  },
  noindex: {
    label: 'No index',
    meaning: 'The edge answers with a robots.txt that blocks indexing. The origin is not reached.'
  }
}

export const BRANCH_MODE: Record<EnvironmentBranchMode, string> = {
  branch_is: 'Branch is',
  branch_starts_with: 'Branch starts with',
  branch_ends_with: 'Branch ends with'
}

export const DEPLOYMENT_STATUS: Record<
  EnvironmentDeploymentStatus,
  { severity: StatusIndicatorSeverity; loading: boolean }
> = {
  Ready: { severity: 'success', loading: false },
  Building: { severity: 'info', loading: true },
  Queued: { severity: 'neutral', loading: false },
  Failed: { severity: 'danger', loading: false },
  Canceled: { severity: 'neutral', loading: false }
}

export const DOMAIN_STATUS: Record<EnvironmentDomainStatus, StatusIndicatorSeverity> = {
  Active: 'success',
  'Pending validation': 'warning',
  Failed: 'danger'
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

export const branchSummary = (tracking: EnvironmentSettings['branchTracking']) =>
  tracking ? `${BRANCH_MODE[tracking.mode]} ${tracking.branch}` : 'Off'

export interface EnvironmentSettingsErrors {
  name?: string
  ipAllowlist?: string
  branch?: string
}

export function environmentSettingsErrors(
  values: EnvironmentSettings,
  allowlistOn: boolean,
  takenNames: string[]
): EnvironmentSettingsErrors {
  const errors: EnvironmentSettingsErrors = {}
  const name = values.name.trim()
  if (!name) errors.name = 'Enter a name for the environment.'
  else if (takenNames.some((taken) => taken.toLowerCase() === name.toLowerCase()))
    errors.name = `The service already has an environment named ${name}.`
  const invalid = values.ipAllowlist.filter((entry) => !isAllowlistEntry(entry))
  if (allowlistOn && !values.ipAllowlist.length)
    errors.ipAllowlist = 'Add at least one address, or turn the allowlist off.'
  else if (invalid.length)
    errors.ipAllowlist = `${invalid[0]} is not an IPv4 address or CIDR range, such as 203.0.113.0/24.`
  if (values.branchTracking && !values.branchTracking.branch.trim())
    errors.branch = 'Enter the branch to track, such as main.'
  return errors
}
