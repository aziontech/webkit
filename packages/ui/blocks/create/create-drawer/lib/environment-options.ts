import type { CreateDrawerDeploymentPolicy } from '../create-drawer.vue'
import type { DrawerCopy } from './drawer-copy'

export type RobotsPolicy = 'preserve_origin' | 'index' | 'noindex'
export type BranchMode = 'branch_is' | 'branch_starts_with' | 'branch_ends_with'

export const deploymentPolicies = (
  copy: DrawerCopy
): { value: CreateDrawerDeploymentPolicy; label: string; description: string }[] => [
  { value: 'single_version', label: copy.policySingle, description: copy.policySingleDescription },
  {
    value: 'versioned_urls',
    label: copy.policyVersioned,
    description: copy.policyVersionedDescription
  }
]
export const robotsPolicies = (
  copy: DrawerCopy
): { value: RobotsPolicy; label: string; description: string }[] => [
  {
    value: 'preserve_origin',
    label: copy.robotsPreserve,
    description: copy.robotsPreserveDescription
  },
  { value: 'index', label: copy.robotsIndex, description: copy.robotsIndexDescription },
  { value: 'noindex', label: copy.robotsNoIndex, description: copy.robotsNoIndexDescription }
]
export const branchModes = (copy: DrawerCopy): { value: BranchMode; label: string }[] => [
  { value: 'branch_is', label: copy.branchIs },
  { value: 'branch_starts_with', label: copy.branchStartsWith },
  { value: 'branch_ends_with', label: copy.branchEndsWith }
]

const isOctet = (octet: string) =>
  /^\d{1,3}$/.test(octet) && Number(octet) <= 255 && (octet === '0' || !octet.startsWith('0'))
export const isIpOrCidr = (entry: string) => {
  const [address = '', prefix, ...rest] = entry.split('/')
  if (rest.length) return false
  const octets = address.split('.')
  if (octets.length !== 4 || !octets.every(isOctet)) return false
  return prefix === undefined || (/^\d{1,2}$/.test(prefix) && Number(prefix) <= 32)
}
