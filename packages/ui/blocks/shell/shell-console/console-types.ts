import type { TagSeverity, TagVariant } from '@aziontech/ui/tag'

/** The level of an account in the account tree. */
export type ShellConsoleAccountType = 'organization' | 'group' | 'workspace'

/** How the account switch draws one account level. */
export interface ShellConsoleAccountTypeMeta {
  /** Key of the level's name in the block's copy. */
  copyKey: 'organization' | 'group' | 'workspace'
  /** Icon class of the level. */
  icon: string
  /** Tag severity of the level. */
  severity?: TagSeverity
  /** Tag variant of the level. */
  variant?: TagVariant
}

/** One account the account switch lists. */
export interface ShellConsoleSwitchAccount {
  /** Account ID. */
  id: string
  /** Client ID. */
  clientId: string
  /** Account name. */
  name: string
  /** Level in the tree. */
  type: ShellConsoleAccountType
  /** The parent account, or null for a root. */
  parentId: string | null
  /** An organization's mark palette, the accent picked at onboarding: three theme colors. */
  colors?: string[]
}

export const ACCOUNT_TYPES: Record<ShellConsoleAccountType, ShellConsoleAccountTypeMeta> = {
  organization: { copyKey: 'organization', icon: 'az az-building', variant: 'primary' },
  group: { copyKey: 'group', icon: 'az az-users', severity: 'info' },
  workspace: { copyKey: 'workspace', icon: 'az az-layout-grid', severity: 'neutral' }
}

/** What a notification reports. */
export type ShellConsoleNotificationKind = 'deploy-failed' | 'deploy-succeeded' | 'info'

/** One entry of the notification list. */
export interface ShellConsoleNotification {
  /** Stable key. */
  id: string
  /** What it reports, which picks its icon. */
  kind: ShellConsoleNotificationKind
  /** The headline. */
  title: string
  /** One sentence of detail. */
  description: string
  /** When it happened, as shown. */
  time: string
  /** The user has seen it. */
  read: boolean
}
