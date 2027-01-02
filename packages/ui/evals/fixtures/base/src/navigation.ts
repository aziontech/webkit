import type { ConsoleLayoutNavGroup } from '@aziontech/ui/console-layout-root'

export const navigation: ConsoleLayoutNavGroup[] = [
  {
    id: 'overview',
    label: 'Overview',
    icon: 'az az-layout-grid',
    items: [{ id: 'home', label: 'Home', icon: 'az az-chart-bar', href: '/' }]
  },
  {
    id: 'build',
    label: 'Build',
    icon: 'az az-build-pillar',
    items: [
      { id: 'functions', label: 'Functions', icon: 'az az-functions', href: '/functions' },
      { id: 'domains', label: 'Domains', icon: 'az az-globe', href: '/domains' }
    ]
  },
  {
    id: 'secure',
    label: 'Secure',
    icon: 'az az-secure-pillar',
    items: [
      {
        id: 'network-lists',
        label: 'Network Lists',
        icon: 'az az-network-lists',
        href: '/network-lists'
      }
    ]
  }
]
