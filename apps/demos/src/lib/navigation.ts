import type { ConsoleLayoutNavGroup, ConsoleLayoutNavItem } from '@aziontech/ui/console-layout-root'

import { sampleNavigation } from '../blocks/shell-console.sample'

const appHref = (href: string) => (href === '/' ? '/app' : `/app${href}`)

const DEMO_ITEMS: Record<string, ConsoleLayoutNavItem[]> = {
  overview: [{ id: 'copilot', label: 'Agent', icon: 'az az-ask-azion', href: '/assistant' }],
  Build: [{ id: 'resources', label: 'Resources', icon: 'az az-box', href: '/resources' }]
}

const DEMO_LABELS: Record<string, string> = { 'settings-sessions': 'Sign-in history' }

const SUPPORT: ConsoleLayoutNavGroup = {
  label: 'Support',
  items: [
    { id: 'support-tickets', label: 'Tickets', icon: 'az az-ticket', href: '/support' },
    {
      id: 'support-canned-responses',
      label: 'Canned responses',
      icon: 'az az-reply',
      href: '/support/settings/canned-responses'
    }
  ]
}

function withDemo(group: ConsoleLayoutNavGroup): ConsoleLayoutNavGroup {
  const extra = DEMO_ITEMS[group.label ?? 'overview'] ?? []
  const items = [...extra, ...group.items]
  return { ...group, items: items.map(inApp) }
}

function inApp(item: ConsoleLayoutNavItem): ConsoleLayoutNavItem {
  return {
    ...item,
    ...(DEMO_LABELS[item.id] ? { label: DEMO_LABELS[item.id] } : {}),
    ...(item.href ? { href: appHref(item.href) } : {}),
    ...(item.groups ? { groups: item.groups.map(withDemo) } : {}),
    ...(item.children ? { children: item.children.map(inApp) } : {})
  }
}

const groups = sampleNavigation.map(withDemo)

export const navigation: ConsoleLayoutNavGroup[] = [
  ...groups.slice(0, -1),
  withDemo(SUPPORT),
  ...groups.slice(-1)
]

export const ACCOUNT_ROUTES = {
  profile: '/app/profile',
  settings: '/app/settings',
  'api-keys': '/app/settings/credentials',
  upgrade: '/app/onboarding/plan',
  logout: '/app/auth/sign-in'
} as const
