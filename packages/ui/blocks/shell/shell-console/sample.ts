import danielParkAvatar from '@aziontech/ui/assets/placeholder-avatar-10.jpg'
import type { ConsoleLayoutAccount, ConsoleLayoutNavGroup } from '@aziontech/ui/console-layout-root'
import type {
  ConversationHistoryItem,
  ConversationHistoryProject
} from '@aziontech/ui/conversation-history'
import type { TagSeverity, TagVariant } from '@aziontech/ui/tag'

import type { ShellConsoleLimit, ShellConsoleRecent } from './shell-console.vue'

export const sampleNavigation: ConsoleLayoutNavGroup[] = [
  {
    id: 'overview',
    label: 'Overview',
    icon: 'az az-layout-grid',
    items: [
      {
        id: 'dashboard',
        label: 'Dashboard',
        icon: 'az az-chart-bar',
        href: '/'
      },
      {
        id: 'activity-feed',
        label: 'Activity Feed',
        icon: 'az az-wave-pulse',
        href: '/activity'
      }
    ]
  },
  {
    id: 'ai',
    label: 'AI',
    icon: 'az az-ask-azion',
    items: []
  },
  {
    id: 'build',
    label: 'Build',
    icon: 'az az-build-pillar',
    items: [
      {
        id: 'applications',
        label: 'Applications',
        icon: 'az az-applications',
        href: '/applications'
      },
      {
        id: 'functions',
        label: 'Functions',
        icon: 'az az-functions',
        href: '/functions'
      },
      {
        id: 'variables',
        label: 'Variables',
        icon: 'az az-variables',
        href: '/variables'
      },
      {
        id: 'connectors',
        label: 'Connectors',
        icon: 'az az-connectors',
        href: '/connectors'
      },
      {
        id: 'custom-pages',
        label: 'Custom Pages',
        icon: 'az az-custom-pages',
        href: '/custom-pages'
      },
      {
        id: 'marketplace',
        label: 'Marketplace',
        icon: 'az az-marketplace',
        href: '/marketplace'
      }
    ]
  },
  {
    id: 'secure',
    label: 'Secure',
    icon: 'az az-secure-pillar',
    items: [
      {
        id: 'firewall',
        label: 'Firewall',
        icon: 'az az-firewall',
        href: '/firewall'
      },
      {
        id: 'edge-dns',
        label: 'Edge DNS',
        icon: 'az az-edge-dns',
        href: '/edge-dns'
      },
      {
        id: 'waf-rules',
        label: 'WAF Rules',
        icon: 'az az-waf',
        href: '/waf-rules'
      },
      {
        id: 'certificate-manager',
        label: 'Certificate Manager',
        icon: 'az az-certificate-manager',
        href: '/certificate-manager'
      },
      {
        id: 'network-lists',
        label: 'Network Lists',
        icon: 'az az-network-lists',
        href: '/network-lists'
      }
    ]
  },
  {
    id: 'store',
    label: 'Store',
    icon: 'az az-store-pillar',
    items: [
      {
        id: 'object-storage',
        label: 'Object Storage',
        icon: 'az az-object-storage',
        href: '/object-storage'
      },
      {
        id: 'sql-database',
        label: 'SQL Database',
        icon: 'az az-sql-database',
        href: '/sql-database',
        tagValue: 'Preview'
      }
    ]
  },
  {
    id: 'observe',
    label: 'Observe',
    icon: 'az az-observe-pillar',
    items: [
      {
        id: 'data-stream',
        label: 'Data Stream',
        icon: 'az az-data-stream',
        href: '/data-stream'
      },
      {
        id: 'edge-pulse',
        label: 'Edge Pulse',
        icon: 'az az-edge-pulse',
        href: '/edge-pulse'
      },
      {
        id: 'real-time-metrics',
        label: 'Real-Time Metrics',
        icon: 'az az-real-time-metrics',
        href: '/real-time-metrics'
      },
      {
        id: 'real-time-events',
        label: 'Real-Time Events',
        icon: 'az az-real-time-events',
        href: '/real-time-events'
      },
      {
        id: 'real-time-purge',
        label: 'Real-Time Purge',
        icon: 'az az-real-time-purge',
        href: '/real-time-purge'
      }
    ]
  },
  {
    id: 'settings',
    label: 'Settings',
    icon: 'az az-settings',
    pinned: true,
    items: [
      {
        id: 'settings-general',
        label: 'General',
        icon: 'az az-sliders-horizontal',
        href: '/settings'
      },
      {
        id: 'settings-build',
        label: 'Build and deployment',
        icon: 'az az-hammer',
        href: '/settings/build-deployment'
      },
      {
        id: 'settings-environments',
        label: 'Environments',
        icon: 'az az-layers',
        href: '/settings/environments'
      },
      {
        id: 'settings-users',
        label: 'Users management',
        icon: 'az az-users',
        href: '/settings/users'
      },
      {
        id: 'settings-teams',
        label: 'Teams and permissions',
        icon: 'az az-id-card',
        href: '/settings/teams'
      },
      {
        id: 'settings-tokens',
        label: 'Personal tokens',
        icon: 'az az-key',
        href: '/settings/tokens'
      },
      {
        id: 'settings-credentials',
        label: 'Credentials',
        icon: 'az az-fingerprint-pattern',
        href: '/settings/credentials'
      },
      {
        id: 'settings-mfa',
        label: 'Multi-factor auth',
        icon: 'az az-lock',
        href: '/settings/mfa'
      },
      {
        id: 'settings-sessions',
        label: 'Active sessions',
        icon: 'az az-laptop',
        href: '/settings/sessions'
      },
      {
        id: 'settings-activity',
        label: 'Activity history',
        icon: 'az az-history',
        href: '/settings/activity'
      },
      {
        id: 'settings-billing',
        label: 'Billing and plan',
        icon: 'az az-credit-card',
        href: '/settings/billing'
      }
    ]
  }
]

export const sampleChatsNow = '2026-12-03T12:00:00Z'

export const sampleChats: ConversationHistoryItem[] = [
  { id: 'c1', title: 'Why does acme-store return 502 errors?', updatedAt: '2026-12-03T11:10:00Z' },
  { id: 'c2', title: 'Purge the cache after a deploy', updatedAt: '2026-12-03T09:40:00Z' },
  { id: 'c3', title: 'A Firewall rule for login attempts', updatedAt: '2026-12-02T17:15:00Z' },
  { id: 'c4', title: 'Move docs-site redirects to Functions', updatedAt: '2026-11-30T10:20:00Z' }
]

export const sampleAccount: ConsoleLayoutAccount = {
  name: 'Daniel Park',
  email: 'daniel.park@example.com',
  src: danielParkAvatar
}

export const sampleRecents: ShellConsoleRecent[] = [
  { id: 'azion-site', label: 'azion-site', icon: 'az az-applications', type: 'Application' },
  { id: 'edge-auth', label: 'edge-auth', icon: 'az az-functions', type: 'Function' },
  { id: 'shop-assets', label: 'shop-assets', icon: 'az az-object-storage', type: 'Bucket' }
]

/** The level of an account in the account tree. */
export type ShellConsoleAccountType = 'organization' | 'group' | 'workspace'

/** How the account switch draws one account level. */
export interface ShellConsoleAccountTypeMeta {
  /** The level's name. */
  label: string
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

export const sampleAccountTypes: Record<ShellConsoleAccountType, ShellConsoleAccountTypeMeta> = {
  organization: { label: 'Organization', icon: 'az az-building', variant: 'primary' },
  group: { label: 'Group', icon: 'az az-users', severity: 'info' },
  workspace: { label: 'Workspace', icon: 'az az-layout-grid', severity: 'neutral' }
}

export const sampleActiveAccountKey = '2201'

export const sampleSwitchAccounts: ShellConsoleSwitchAccount[] = [
  {
    id: '1001',
    clientId: '7f3a1',
    name: 'Acme Inc.',
    type: 'organization',
    parentId: null,
    colors: ['var(--primary)', 'var(--primary)', 'var(--warning)']
  },
  { id: '1140', clientId: '7f3b9', name: 'Retail', type: 'group', parentId: '1001' },
  { id: '2201', clientId: '8a0c2', name: 'Storefront EU', type: 'workspace', parentId: '1140' },
  { id: '2202', clientId: '8a0c7', name: 'Storefront US', type: 'workspace', parentId: '1140' },
  { id: '1150', clientId: '7f3c4', name: 'Media', type: 'group', parentId: '1001' },
  { id: '2310', clientId: '8b114', name: 'Video platform', type: 'workspace', parentId: '1150' },
  {
    id: '3001',
    clientId: '9c201',
    name: 'Acme Labs',
    type: 'organization',
    parentId: null,
    colors: ['var(--info)', 'var(--info)', 'var(--info-mark)']
  },
  { id: '3105', clientId: '9c2e8', name: 'Research', type: 'workspace', parentId: '3001' }
]

export const sampleWorkspaceKey = '2201'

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

export const sampleNotifications: ShellConsoleNotification[] = [
  {
    id: 'run-4182',
    kind: 'deploy-failed',
    title: 'azion-site failed to deploy',
    description: 'The build stopped at step 3 of 5: a module could not be resolved.',
    time: '2 min ago',
    read: false
  },
  {
    id: 'run-4181',
    kind: 'deploy-succeeded',
    title: 'edge-auth is live',
    description: 'Deployed to production in 48 seconds.',
    time: '25 min ago',
    read: false
  },
  {
    id: 'invite-77',
    kind: 'info',
    title: 'Sam joined the team',
    description: 'Sam accepted your invitation and can now edit applications.',
    time: 'Yesterday',
    read: true
  }
]

export const sampleAgentHistoryNow = '2026-11-19T12:00:00Z'

export const sampleAgentProjects: ConversationHistoryProject[] = [
  { id: 'storefront', title: 'storefront' },
  { id: 'docs-site', title: 'docs-site' },
  { id: 'security-review', title: 'Security review' }
]

export const sampleAgentOpenKeys: string[] = ['storefront']

export const sampleAgentChats: ConversationHistoryItem[] = [
  {
    id: 'h1',
    title: 'Why does storefront return 502 errors?',
    updatedAt: '2026-11-19T11:02:00Z',
    projectId: 'storefront',
    tag: 'Bug',
    description: 'fix/checkout-timeout'
  },
  {
    id: 'h2',
    title: 'Purge the cache on deploy',
    updatedAt: '2026-11-19T09:40:00Z',
    pinned: true
  },
  {
    id: 'h3',
    title: 'A WAF rule for login attempts',
    updatedAt: '2026-11-18T17:15:00Z',
    projectId: 'security-review',
    status: 'error'
  },
  {
    id: 'h4',
    title: 'Top orders query',
    updatedAt: '2026-11-16T10:20:00Z',
    projectId: 'storefront',
    description: 'acme-store',
    status: 'success'
  },
  { id: 'h5', title: 'Move DNS records to Azion', updatedAt: '2026-11-04T14:05:00Z' },
  {
    id: 'h6',
    title: 'Image optimization for docs-site',
    updatedAt: '2026-09-28T08:30:00Z',
    projectId: 'docs-site'
  },
  { id: 'h7', title: 'Set up a custom domain', updatedAt: '2026-11-12T15:30:00Z' },
  {
    id: 'h8',
    title: 'Migrate acme-store to the new runtime',
    updatedAt: '2026-11-19T11:50:00Z',
    status: 'running',
    description: 'feat/runtime-upgrade'
  },
  {
    id: 'h9',
    title: 'Write the cache tests',
    updatedAt: '2026-11-19T11:40:00Z',
    status: 'running',
    description: 'test/cache'
  },
  {
    id: 'h10',
    title: 'Draft the docs-site navigation',
    updatedAt: '2026-11-02T09:30:00Z',
    archived: true
  }
]

export const sampleAgentPrompt =
  'Set up the Azion CLI, connect the Azion docs over MCP and link this project to my Azion account.'

export const sampleLimits: ShellConsoleLimit[] = [
  { id: 'object-storage', label: 'Object Storage', used: 88, included: 100, unit: 'GB' },
  { id: 'firewall-requests', label: 'Firewall requests', used: 82, included: 100, unit: 'M' },
  {
    id: 'function-compute',
    label: 'Function compute time',
    used: 31.5,
    included: 50,
    unit: 'hours'
  },
  { id: 'application-requests', label: 'Application requests', used: 6.2, included: 10, unit: 'M' },
  { id: 'sql-storage', label: 'SQL Database storage', used: 0.41, included: 1, unit: 'GB' },
  { id: 'events-storage', label: 'Real-Time Events storage', used: 2.3, included: 10, unit: 'GB' }
]

export const sampleShellConsole = {
  navigation: sampleNavigation,
  activeKey: 'applications',
  account: sampleAccount,
  recents: sampleRecents,
  chats: sampleChats,
  now: sampleChatsNow,
  limits: sampleLimits,
  agentPrompt: sampleAgentPrompt,
  hierarchy: sampleSwitchAccounts,
  workspaceKey: sampleWorkspaceKey
}
