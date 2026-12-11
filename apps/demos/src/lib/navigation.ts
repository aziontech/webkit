import accountAvatar from '@aziontech/ui/assets/placeholder-avatar-4.jpg'
import type { ConsoleLayoutNavGroup, ConsoleLayoutNavItem } from '@aziontech/ui/console-layout-root'
import { reactive } from 'vue'

export const accountSettings: ConsoleLayoutNavItem[] = [
  {
    id: 'settings-general',
    label: 'General',
    icon: 'az az-settings',
    href: '/app/settings/general'
  },
  {
    id: 'overview-activity',
    label: 'Activity Feed',
    icon: 'az az-wave-pulse',
    href: '/app/settings/activity'
  },
  {
    id: 'account-organization',
    label: 'Manage resources',
    icon: 'az az-building',
    href: '/app/account/organization'
  },
  {
    id: 'account-users',
    label: 'Users',
    icon: 'az az-users',
    href: '/app/account/users'
  },
  {
    id: 'account-teams',
    label: 'Teams and permissions',
    icon: 'az az-id-card',
    href: '/app/account/teams'
  },
  {
    id: 'account-billing',
    label: 'Billing',
    icon: 'az az-credit-card',
    href: '/app/account/billing'
  },
  {
    id: 'account-usage',
    label: 'Usage',
    icon: 'az az-gauge',
    href: '/app/account/usage'
  },
  {
    id: 'settings-api-keys',
    label: 'Integration keys',
    icon: 'az az-azion-api',
    href: '/app/settings/api-keys'
  },
  {
    id: 'account-security',
    label: 'Multi-factor authentication',
    icon: 'az az-lock',
    href: '/app/account/security'
  }
]

export const personalSettings: ConsoleLayoutNavItem[] = [
  {
    id: 'profile',
    label: 'Profile',
    icon: 'az az-user',
    href: '/app/profile'
  },
  {
    id: 'account-tokens',
    label: 'Personal tokens',
    icon: 'az az-key',
    href: '/app/account/tokens'
  }
]

export const navigation: ConsoleLayoutNavGroup[] = [
  {
    id: 'overview',
    label: 'Home',
    icon: 'az az-home',
    items: []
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
        id: 'workloads',
        label: 'Workloads',
        icon: 'az az-workloads',
        href: '/app/workloads'
      },
      {
        id: 'applications',
        label: 'Applications',
        icon: 'az az-applications',
        href: '/app/applications'
      },
      {
        id: 'deployments',
        label: 'Deployments',
        icon: 'az az-cloud-upload',
        href: '/app/deployments'
      },
      {
        id: 'functions',
        label: 'Functions',
        icon: 'az az-functions',
        href: '/app/functions'
      },
      {
        id: 'domains',
        label: 'Domains',
        icon: 'az az-domains',
        href: '/app/domains'
      },
      {
        id: 'edge-dns',
        label: 'Edge DNS',
        icon: 'az az-edge-dns',
        href: '/app/dns'
      },
      {
        id: 'object-storage',
        label: 'Object Storage',
        icon: 'az az-object-storage',
        href: '/app/storage'
      },
      {
        id: 'sql-database',
        label: 'SQL Database',
        icon: 'az az-sql-database',
        href: '/app/sql-database'
      },
      {
        id: 'variables',
        label: 'Variables',
        icon: 'az az-variables',
        href: '/app/variables'
      }
    ]
  },
  {
    id: 'observe',
    label: 'Observe',
    icon: 'az az-observe-pillar',
    items: [
      {
        id: 'observe-dashboards',
        label: 'Dashboards',
        icon: 'az az-layout-grid',
        href: '/app/observe/dashboards'
      },
      {
        id: 'observe-analytics',
        label: 'Analytics',
        icon: 'az az-chart-line',
        href: '/app/observe/analytics'
      },
      {
        id: 'observe-alerts',
        label: 'Alerts',
        icon: 'az az-bell',
        href: '/app/observe/alerts'
      },
      {
        id: 'observe-events',
        label: 'Events',
        icon: 'az az-real-time-events',
        href: '/app/observe/events'
      },
      {
        id: 'observe-experience',
        label: 'Experience score',
        icon: 'az az-gauge',
        href: '/app/observe/experience'
      },
      {
        id: 'observe-service-monitoring',
        label: 'Service monitoring',
        icon: 'az az-real-time-metrics',
        href: '/app/observe/service-monitoring'
      },
      {
        id: 'observe-traffic',
        label: 'Traffic overview',
        icon: 'az az-chart-bar',
        href: '/app/observe/traffic'
      },
      {
        id: 'observe-executive-summary',
        label: 'Executive summary',
        icon: 'az az-chart-pie',
        href: '/app/observe/executive-summary'
      }
    ]
  },
  {
    id: 'secure',
    label: 'Secure',
    icon: 'az az-secure-pillar',
    items: [
      {
        id: 'secure-overview',
        label: 'Security overview',
        icon: 'az az-shield',
        href: '/app/secure/overview'
      },
      {
        id: 'network-lists',
        label: 'Network Lists',
        icon: 'az az-network-lists',
        href: '/app/network-lists'
      },
      {
        id: 'secure-rules',
        label: 'Rules',
        icon: 'az az-rules-engine',
        href: '/app/secure/rules'
      },
      {
        id: 'secure-waf-tuning',
        label: 'WAF tuning',
        icon: 'az az-firewall',
        href: '/app/secure/waf-tuning'
      },
      {
        id: 'secure-scans',
        label: 'Scan results',
        icon: 'az az-shield-check',
        href: '/app/secure/scans'
      }
    ]
  },
  {
    id: 'support',
    label: 'Support',
    icon: 'az az-ticket',
    items: [
      {
        id: 'support-tickets',
        label: 'Tickets',
        icon: 'az az-ticket',
        href: '/app/support'
      },
      {
        id: 'support-canned-responses',
        label: 'Canned responses',
        icon: 'az az-reply',
        href: '/app/support/settings/canned-responses'
      }
    ]
  },
  {
    id: 'settings',
    label: 'Settings',
    icon: 'az az-settings',
    pinned: true,
    items: [],
    groups: [
      { id: 'account', label: 'Account', items: personalSettings },
      { id: 'organization', label: 'Organization', items: accountSettings }
    ]
  },
  {
    id: 'states',
    label: 'States',
    icon: 'az az-layers',
    items: [
      {
        id: 'state-loading',
        label: 'Loading',
        icon: 'az az-spinner',
        href: '/app/states/loading'
      },
      {
        id: 'state-first-use',
        label: 'First use',
        icon: 'az az-sparkles',
        href: '/app/states/first-use'
      },
      {
        id: 'state-form-validation',
        label: 'Form validation',
        icon: 'az az-list-check',
        href: '/app/states/form-validation'
      },
      {
        id: 'state-project-intake',
        label: 'Project intake',
        icon: 'az az-inbox',
        href: '/app/states/project-intake'
      },
      {
        id: 'state-error',
        label: 'Error page',
        icon: 'az az-triangle-alert',
        href: '/app/states/error'
      },
      {
        id: 'state-edge-error',
        label: 'Edge error page',
        icon: 'az az-shield-exclamation-point',
        href: '/app/states/edge-error'
      }
    ]
  },
  {
    id: 'marketplace',
    label: 'Marketplace',
    icon: 'az az-marketplace',
    items: []
  }
]

export const MARKETPLACE = '/app/marketplace'

export const HOME = '/app/home'

export const organization = reactive({
  name: 'Acme',
  id: '42804',
  clientId: '6227n'
})

export const account = reactive({
  name: 'John Smith',
  email: 'john.smith@example.com',
  src: accountAvatar
})
