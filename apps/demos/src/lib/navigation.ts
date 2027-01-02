import type { BreadcrumbItemData } from '@aziontech/ui/breadcrumb-root'
import type { ConsoleLayoutNavGroup, ConsoleLayoutNavItem } from '@aziontech/ui/console-layout-root'

import { sampleNavigation } from '../blocks/shell-console.sample'

const appHref = (href: string) => (href === '/' ? '/console' : `/console${href}`)

const DEMO_ITEMS: Record<string, ConsoleLayoutNavItem[]> = {
  overview: [{ id: 'copilot', label: 'Agent', icon: 'az az-ask-azion', href: '/assistant' }],
  Build: [{ id: 'resources', label: 'Resources', icon: 'az az-box', href: '/resources' }],
  Secure: [
    {
      id: 'secure-overview',
      label: 'Security overview',
      icon: 'az az-shield',
      href: '/secure/overview'
    },
    { id: 'secure-rules', label: 'Rules', icon: 'az az-rules-engine', href: '/secure/rules' },
    {
      id: 'secure-waf-tuning',
      label: 'WAF tuning',
      icon: 'az az-firewall',
      href: '/secure/waf-tuning'
    },
    { id: 'secure-scans', label: 'Scan results', icon: 'az az-shield-check', href: '/secure/scans' }
  ],
  Observe: [
    {
      id: 'observe-dashboards',
      label: 'Dashboards',
      icon: 'az az-layout-grid',
      href: '/observe/dashboards'
    },
    {
      id: 'observe-analytics',
      label: 'Analytics',
      icon: 'az az-chart-line',
      href: '/observe/analytics'
    },
    { id: 'observe-alerts', label: 'Alerts', icon: 'az az-bell', href: '/observe/alerts' },
    {
      id: 'observe-events',
      label: 'Events',
      icon: 'az az-real-time-events',
      href: '/observe/events'
    },
    {
      id: 'observe-experience',
      label: 'Experience score',
      icon: 'az az-gauge',
      href: '/observe/experience'
    },
    {
      id: 'observe-service-monitoring',
      label: 'Service monitoring',
      icon: 'az az-real-time-metrics',
      href: '/observe/service-monitoring'
    },
    {
      id: 'observe-traffic',
      label: 'Traffic overview',
      icon: 'az az-chart-bar',
      href: '/observe/traffic'
    },
    {
      id: 'observe-executive-summary',
      label: 'Executive summary',
      icon: 'az az-chart-pie',
      href: '/observe/executive-summary'
    }
  ]
}

const DEMO_LABELS: Record<string, string> = { 'settings-sessions': 'Sign-in history' }

const SUPPORT: ConsoleLayoutNavGroup = {
  label: 'Support',
  icon: 'az az-headphones',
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
  profile: '/console/profile',
  settings: '/console/settings',
  'api-keys': '/console/settings/credentials',
  upgrade: '/console/onboarding/plan',
  logout: '/console/auth/sign-in'
} as const

const GROUP_HOMES: Record<string, string> = {
  Build: '/console/resources',
  Store: '/console/object-storage',
  Secure: '/console/secure/overview',
  Observe: '/console/observe/dashboards',
  Workloads: '/console/workloads',
  Services: '/console/services',
  Agent: '/console/assistant',
  Support: '/console/support',
  States: '/console/states/first-use',
  'Account settings': '/console/settings'
}

export function linkGroups(trail: readonly BreadcrumbItemData[]): BreadcrumbItemData[] {
  return trail.map((item, index) => {
    const href = item.href ?? GROUP_HOMES[item.label]
    return index < trail.length - 1 && href ? { ...item, href } : item
  })
}
