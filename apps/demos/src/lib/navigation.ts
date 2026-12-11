import type { ConsoleLayoutNavGroup } from '@aziontech/ui/console-layout-root'

export const navigation: ConsoleLayoutNavGroup[] = [
  {
    items: [{ id: 'copilot', label: 'Agent', icon: 'az az-ask-azion', href: '/app/assistant' }]
  },
  {
    label: 'Build',
    items: [{ id: 'resources', label: 'Resources', icon: 'az az-box', href: '/app/resources' }]
  },
  {
    label: 'Secure',
    items: [
      {
        id: 'network-lists',
        label: 'Network Lists',
        icon: 'az az-network-lists',
        href: '/app/network-lists'
      }
    ]
  },
  {
    label: 'Support',
    items: [
      { id: 'support-tickets', label: 'Tickets', icon: 'az az-ticket', href: '/app/support' },
      {
        id: 'support-canned-responses',
        label: 'Canned responses',
        icon: 'az az-reply',
        href: '/app/support/settings/canned-responses'
      }
    ]
  },
  {
    label: 'More',
    items: [
      {
        id: 'settings',
        label: 'Settings',
        icon: 'az az-settings',
        type: 'drill',
        groups: [
          {
            label: 'Settings',
            items: [
              { id: 'settings-preferences', label: 'Preferences', href: '/app/settings' },
              { id: 'settings-api-keys', label: 'Integration keys', href: '/app/settings/api-keys' }
            ]
          }
        ]
      }
    ]
  }
]

export const ACCOUNT_ROUTES = {
  profile: '/app/profile',
  settings: '/app/settings',
  'api-keys': '/app/settings/api-keys',
  upgrade: '/app/onboarding/plan',
  logout: '/app/onboarding'
} as const
