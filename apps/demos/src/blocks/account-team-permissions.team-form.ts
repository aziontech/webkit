import { nextTick } from 'vue'

import type { TeamPermissionsCopy } from './account-team-permissions.team-permissions-copy'

export interface TeamFormErrors {
  /** Message under the Name field; empty when valid. */
  name: string
  /** Message over the permissions table; empty when valid. */
  permissions: string
}

export const focusById = (id: string) => nextTick(() => document.getElementById(id)?.focus())

export function validateTeam(
  name: string,
  permissions: string[],
  errors: TeamFormErrors,
  copy: TeamPermissionsCopy
): boolean {
  errors.name = name.trim() ? '' : copy.nameRequired
  errors.permissions = permissions.length ? '' : copy.permissionsRequired
  if (errors.name) {
    focusById('team-name')
    return false
  }
  if (errors.permissions) {
    focusById('team-permissions-filter')
    return false
  }
  return true
}

const PERMISSION_KEYS: Record<string, keyof TeamPermissionsCopy> = {
  'applications.view': 'permissionApplicationsView',
  'applications.edit': 'permissionApplicationsEdit',
  'domains.view': 'permissionDomainsView',
  'domains.edit': 'permissionDomainsEdit',
  'firewall.view': 'permissionFirewallView',
  'firewall.edit': 'permissionFirewallEdit',
  'certificates.view': 'permissionCertificatesView',
  'certificates.edit': 'permissionCertificatesEdit',
  'storage.view': 'permissionStorageView',
  'storage.edit': 'permissionStorageEdit',
  'metrics.view': 'permissionMetricsView',
  'logs.view': 'permissionLogsView',
  'billing.view': 'permissionBillingView',
  'billing.edit': 'permissionBillingEdit',
  'users.view': 'permissionUsersView',
  'users.edit': 'permissionUsersEdit',
  'tokens.edit': 'permissionTokensEdit'
}

export const allPermissions = Object.keys(PERMISSION_KEYS)

export const permissionLabel = (copy: TeamPermissionsCopy, id: string): string => {
  const key = PERMISSION_KEYS[id]
  return key ? (copy[key] as string) : id
}
