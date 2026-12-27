import johnSmithAvatar from '@aziontech/ui/assets/placeholder-avatar-2.jpg'
import ethanBrooksAvatar from '@aziontech/ui/assets/placeholder-avatar-3.jpg'
import jordanKimAvatar from '@aziontech/ui/assets/placeholder-avatar-4.jpg'
import priyaPatelAvatar from '@aziontech/ui/assets/placeholder-avatar-5.jpg'
import samLeeAvatar from '@aziontech/ui/assets/placeholder-avatar-6.jpg'
import rileyCarterAvatar from '@aziontech/ui/assets/placeholder-avatar-7.jpg'
import chrisTaylorAvatar from '@aziontech/ui/assets/placeholder-avatar-8.jpg'

import type { DeployDrawerBoundProject } from './create-deploy-drawer.types'
import type {
  DeployDrawerDependency,
  DeployDrawerDomainGroup,
  DeployDrawerEnvironment,
  DeployDrawerImpact,
  DeployDrawerProject,
  DeployDrawerProjectGroup,
  DeployDrawerResource,
  DeployDrawerTarget,
  DeployDrawerValues,
  DeployDrawerVersion
} from './create-deploy-drawer.vue'

export const sampleResources: DeployDrawerResource[] = [
  {
    key: 'service',
    label: 'Service',
    name: 'web-app',
    icon: 'az az-server',
    note: '',
    total: 6,
    versions: [
      {
        id: 'AEO25I38',
        name: 'AEO25I38',
        author: 'Sam Lee',
        authorAvatar: samLeeAvatar,
        createdAt: '2026-11-09T12:00:00Z',
        active: true
      },
      {
        id: 'AG1VVDJP',
        name: 'AG1VVDJP',
        author: 'Priya Patel',
        authorAvatar: priyaPatelAvatar,
        createdAt: '2026-11-07T12:00:00Z'
      },
      {
        id: 'AHFPL906',
        name: 'AHFPL906',
        author: 'Chris Taylor',
        authorAvatar: chrisTaylorAvatar,
        createdAt: '2026-11-07T12:00:00Z'
      },
      {
        id: 'AITJB4GN',
        name: 'AITJB4GN',
        author: 'Riley Carter',
        authorAvatar: rileyCarterAvatar,
        createdAt: '2026-11-06T12:00:00Z'
      },
      {
        id: 'AK7D0ZX4',
        name: 'AK7D0ZX4',
        author: 'Ethan Brooks',
        authorAvatar: ethanBrooksAvatar,
        createdAt: '2026-11-04T12:00:00Z'
      }
    ],
    owner: true,
    dependencies: [
      {
        key: 'service@AG1VVDJP:module-auth-gateway',
        label: 'Module',
        name: 'auth-gateway',
        icon: 'az az-code',
        note: '',
        total: 8,
        versions: [
          {
            id: 'APICRFV0',
            name: 'APICRFV0',
            author: 'Sam Lee',
            authorAvatar: samLeeAvatar,
            createdAt: '2026-11-08T12:00:00Z'
          },
          {
            id: 'AQW6HBBH',
            name: 'AQW6HBBH',
            author: 'Priya Patel',
            authorAvatar: priyaPatelAvatar,
            createdAt: '2026-11-07T12:00:00Z'
          },
          {
            id: 'ASA076RY',
            name: 'ASA076RY',
            author: 'Chris Taylor',
            authorAvatar: chrisTaylorAvatar,
            createdAt: '2026-11-05T12:00:00Z'
          },
          {
            id: 'ATNTX28F',
            name: 'ATNTX28F',
            author: 'Riley Carter',
            authorAvatar: rileyCarterAvatar,
            createdAt: '2026-11-05T12:00:00Z'
          },
          {
            id: 'AV1NMXOW',
            name: 'AV1NMXOW',
            author: 'Ethan Brooks',
            authorAvatar: ethanBrooksAvatar,
            createdAt: '2026-11-04T12:00:00Z'
          }
        ]
      },
      {
        key: 'service@AG1VVDJP:module-geo-redirect',
        label: 'Module',
        name: 'geo-redirect',
        icon: 'az az-code',
        note: '',
        total: 11,
        versions: [
          {
            id: 'AK16MQ4R',
            name: 'AK16MQ4R',
            author: 'John Smith',
            authorAvatar: johnSmithAvatar,
            createdAt: '2026-11-08T12:00:00Z'
          },
          {
            id: 'ALF0CLL8',
            name: 'ALF0CLL8',
            author: 'Sam Lee',
            authorAvatar: samLeeAvatar,
            createdAt: '2026-11-06T12:00:00Z'
          },
          {
            id: 'AMSU2H1P',
            name: 'AMSU2H1P',
            author: 'Priya Patel',
            authorAvatar: priyaPatelAvatar,
            createdAt: '2026-11-06T12:00:00Z'
          },
          {
            id: 'AO6NSCI6',
            name: 'AO6NSCI6',
            author: 'Chris Taylor',
            authorAvatar: chrisTaylorAvatar,
            createdAt: '2026-11-04T12:00:00Z'
          },
          {
            id: 'APKHI7YN',
            name: 'APKHI7YN',
            author: 'Riley Carter',
            authorAvatar: rileyCarterAvatar,
            createdAt: '2026-11-04T12:00:00Z'
          }
        ]
      },
      {
        key: 'service@AG1VVDJP:integration-payments-api',
        label: 'Integration',
        name: 'payments-api',
        icon: 'az az-link',
        note: '',
        total: 11,
        versions: [
          {
            id: 'ASEKWJQF',
            name: 'ASEKWJQF',
            author: 'Riley Carter',
            authorAvatar: rileyCarterAvatar,
            createdAt: '2026-11-09T15:00:00Z'
          },
          {
            id: 'ATSEMF6W',
            name: 'ATSEMF6W',
            author: 'Ethan Brooks',
            authorAvatar: ethanBrooksAvatar,
            createdAt: '2026-11-08T12:00:00Z'
          },
          {
            id: 'AV68CAND',
            name: 'AV68CAND',
            author: 'Jordan Kim',
            authorAvatar: jordanKimAvatar,
            createdAt: '2026-11-08T12:00:00Z'
          },
          {
            id: 'AWK2263U',
            name: 'AWK2263U',
            author: 'Taylor Reed',
            authorAvatar: rileyCarterAvatar,
            createdAt: '2026-11-07T12:00:00Z'
          },
          {
            id: 'AXXVS1KB',
            name: 'AXXVS1KB',
            author: 'John Smith',
            authorAvatar: johnSmithAvatar,
            createdAt: '2026-11-05T12:00:00Z'
          }
        ]
      }
    ]
  }
]

export const sampleNewProject: DeployDrawerProject = {
  name: 'web-app',
  domain: 'web-app.example.com'
}

export const sampleProjectGroups: DeployDrawerProjectGroup[] = [
  {
    key: 'serving',
    label: 'Serving web-app',
    projects: [
      {
        id: '1020655',
        name: 'project-01',
        detail: '2 environments',
        domains: [
          {
            environment: 'Production',
            total: 8,
            summary: '8 domains',
            domains: [
              'project-1.example.com',
              'project-1-alias-1.example.com',
              'project-1-alias-2.example.com',
              'project-1-alias-3.example.com',
              'project-1-alias-4.example.com',
              'project-1-alias-5.example.com',
              'project-1-alias-6.example.com',
              'project-1-alias-7.example.com'
            ]
          }
        ]
      }
    ]
  },
  {
    key: 'flexible',
    label: 'Flexible',
    projects: [
      {
        id: '1031410004',
        name: 'campaign-landing',
        detail: 'Serves black-friday-2025',
        domains: [
          {
            environment: 'Production',
            total: 1,
            summary: '1 domains',
            domains: ['campaign.example.com']
          }
        ]
      },
      {
        id: '1031410005',
        name: 'docs-site',
        detail: 'Serves docs-web, Preview only',
        domains: [
          {
            environment: 'Preview',
            total: 1,
            summary: '1 domains',
            domains: ['*-preview.docs.example.com']
          }
        ]
      },
      {
        id: '1021001',
        name: 'project-03',
        detail: 'Serves analytics-pro',
        domains: [
          {
            environment: 'Production',
            total: 22,
            summary: '10 of 22 domains',
            domains: [
              'project-3.example.com',
              'project-3-alias-1.example.com',
              'project-3-alias-2.example.com',
              'project-3-alias-3.example.com',
              'project-3-alias-4.example.com',
              'project-3-alias-5.example.com',
              'project-3-alias-6.example.com',
              'project-3-alias-7.example.com',
              'project-3-alias-8.example.com',
              'project-3-alias-9.example.com'
            ]
          }
        ]
      },
      {
        id: '1021866',
        name: 'project-08',
        detail: 'Serves ecommerce-v2',
        domains: [
          {
            environment: 'Production',
            total: 57,
            summary: '10 of 57 domains',
            domains: [
              'project-8.example.com',
              'project-8-alias-1.example.com',
              'project-8-alias-2.example.com',
              'project-8-alias-3.example.com',
              'project-8-alias-4.example.com',
              'project-8-alias-5.example.com',
              'project-8-alias-6.example.com',
              'project-8-alias-7.example.com',
              'project-8-alias-8.example.com',
              'project-8-alias-9.example.com'
            ]
          }
        ]
      },
      {
        id: '1022731',
        name: 'project-13',
        detail: 'Serves mobile-app',
        domains: [
          {
            environment: 'Production',
            total: 92,
            summary: '10 of 92 domains',
            domains: [
              'project-13.example.com',
              'project-13-alias-1.example.com',
              'project-13-alias-2.example.com',
              'project-13-alias-3.example.com',
              'project-13-alias-4.example.com',
              'project-13-alias-5.example.com',
              'project-13-alias-6.example.com',
              'project-13-alias-7.example.com',
              'project-13-alias-8.example.com',
              'project-13-alias-9.example.com'
            ]
          }
        ]
      },
      {
        id: '1023596',
        name: 'project-18',
        detail: 'Serves react-dashboard',
        domains: [
          {
            environment: 'Production',
            total: 28,
            summary: '10 of 28 domains',
            domains: [
              'project-18.example.com',
              'project-18-alias-1.example.com',
              'project-18-alias-2.example.com',
              'project-18-alias-3.example.com',
              'project-18-alias-4.example.com',
              'project-18-alias-5.example.com',
              'project-18-alias-6.example.com',
              'project-18-alias-7.example.com',
              'project-18-alias-8.example.com',
              'project-18-alias-9.example.com'
            ]
          }
        ]
      }
    ]
  }
]

export const sampleEnvironments: DeployDrawerEnvironment[] = [
  {
    name: 'Production',
    description: 'Live traffic. One version serves the domain, and deploying replaces it.',
    tag: 'Last Used'
  },
  {
    name: 'Preview',
    description:
      'Every other branch. Each version keeps its own URL, so a build can be read before it is live.',
    tag: ''
  }
]

export const sampleImpacted: DeployDrawerImpact[] = [
  {
    environment: 'Production',
    projects: [
      {
        id: '1020655',
        name: 'project-01',
        selected: true,
        domains: [
          {
            environment: 'Production',
            total: 8,
            summary: '8 domains',
            domains: [
              'project-1.example.com',
              'project-1-alias-1.example.com',
              'project-1-alias-2.example.com',
              'project-1-alias-3.example.com',
              'project-1-alias-4.example.com',
              'project-1-alias-5.example.com',
              'project-1-alias-6.example.com',
              'project-1-alias-7.example.com'
            ]
          }
        ]
      },
      {
        id: '1021347',
        name: 'project-05',
        domains: [
          {
            environment: 'Production',
            total: 36,
            summary: '10 of 36 domains',
            domains: [
              'project-5.example.com',
              'project-5-alias-1.example.com',
              'project-5-alias-2.example.com',
              'project-5-alias-3.example.com',
              'project-5-alias-4.example.com',
              'project-5-alias-5.example.com',
              'project-5-alias-6.example.com',
              'project-5-alias-7.example.com',
              'project-5-alias-8.example.com',
              'project-5-alias-9.example.com'
            ]
          }
        ]
      },
      {
        id: '1022039',
        name: 'project-09',
        domains: [
          {
            environment: 'Production',
            total: 64,
            summary: '10 of 64 domains',
            domains: [
              'project-9.example.com',
              'project-9-alias-1.example.com',
              'project-9-alias-2.example.com',
              'project-9-alias-3.example.com',
              'project-9-alias-4.example.com',
              'project-9-alias-5.example.com',
              'project-9-alias-6.example.com',
              'project-9-alias-7.example.com',
              'project-9-alias-8.example.com',
              'project-9-alias-9.example.com'
            ]
          }
        ]
      }
    ]
  }
]

export const sampleDefaultValues: Partial<DeployDrawerValues> = {
  versions: { service: 'AG1VVDJP' },
  projectId: '1020655'
}

export const sampleDeployTargets = {
  resources: sampleResources,
  projectGroups: sampleProjectGroups,
  newProject: sampleNewProject,
  environments: sampleEnvironments,
  impacted: sampleImpacted
}

export interface DeployDrawerEnvironmentEntry {
  name: string
  description: string
  lock?: string
}

export interface DeployDrawerReach {
  settings: string
  replaced: string
  groups: DeployDrawerImpact[]
}

const domainGroup = (slug: string, environment: string, total: number): DeployDrawerDomainGroup => {
  const shown = Math.min(total, 10)
  return {
    environment,
    total,
    summary:
      total > shown
        ? `${shown} of ${total} domains`
        : `${total} ${total === 1 ? 'domain' : 'domains'}`,
    domains: Array.from({ length: shown }, (_, index) =>
      index ? `${slug}-alias-${index}.example.com` : `${slug}.example.com`
    )
  }
}

export const sampleEnvironmentEntries: DeployDrawerEnvironmentEntry[] = [
  {
    name: 'Production',
    description: 'Live traffic. One version serves the domain, and deploying replaces it.'
  },
  {
    name: 'Staging',
    description: 'A copy of production for the last checks before a deploy.',
    lock: 'storefront-strict is Strict, so checkout-api stays bound to Staging.'
  },
  {
    name: 'Preview',
    description:
      'Every other branch. Each version keeps its own URL, so a build can be read before it is live.'
  }
]

export const sampleLastUsedEnvironment = 'Production'

export const sampleEnvironmentReach: Record<string, DeployDrawerReach> = {
  Production: {
    settings: 'shared-storefront',
    replaced: 'legacy-web',
    groups: [
      {
        environment: 'Production',
        projects: [
          {
            id: '1020655',
            name: 'project-01',
            selected: true,
            domains: [domainGroup('project-1', 'Production', 8)]
          },
          {
            id: '1021347',
            name: 'project-05',
            domains: [domainGroup('project-5', 'Production', 36)]
          },
          {
            id: '1022039',
            name: 'project-09',
            domains: [domainGroup('project-9', 'Production', 64)]
          }
        ]
      },
      {
        environment: 'Preview',
        projects: [
          {
            id: '1021347',
            name: 'project-05',
            domains: [domainGroup('preview-project-5', 'Preview', 1)]
          }
        ]
      }
    ]
  },
  Staging: { settings: 'storefront-strict', replaced: '', groups: [] },
  Preview: {
    settings: 'web-app-preview',
    replaced: '',
    groups: [
      {
        environment: 'Preview',
        projects: [
          {
            id: '1020655',
            name: 'project-01',
            selected: true,
            domains: [domainGroup('preview-project-1', 'Preview', 1)]
          }
        ]
      }
    ]
  }
}

export const sampleReachOf = (name: string): DeployDrawerReach =>
  sampleEnvironmentReach[name] ?? { settings: '', replaced: '', groups: [] }

export const sampleDeployEnvironments = (name: string): string[] =>
  sampleReachOf(name).groups.map((group) => group.environment)

export const sampleProjectCount = (name: string): number =>
  sampleReachOf(name).groups.reduce((total, group) => total + group.projects.length, 0)

export const sampleEnvironmentChoices = (alsoDeploys: string[]): DeployDrawerEnvironment[] =>
  sampleEnvironmentEntries.map((entry): DeployDrawerEnvironment => {
    if (entry.lock)
      return {
        name: entry.name,
        description: entry.lock,
        tag: 'Strict',
        tagSeverity: 'neutral',
        disabled: true
      }
    if (alsoDeploys.includes(entry.name))
      return { ...entry, tag: 'Also Deploys', tagSeverity: 'warning' }
    return {
      ...entry,
      tag: entry.name === sampleLastUsedEnvironment ? 'Last used' : '',
      tagSeverity: 'info'
    }
  })

const authorAvatars: Record<string, string> = {
  'John Smith': johnSmithAvatar,
  'Ethan Brooks': ethanBrooksAvatar,
  'Jordan Kim': jordanKimAvatar,
  'Priya Patel': priyaPatelAvatar,
  'Sam Lee': samLeeAvatar,
  'Riley Carter': rileyCarterAvatar,
  'Chris Taylor': chrisTaylorAvatar,
  'Taylor Reed': rileyCarterAvatar
}

const version = (
  id: string,
  author: string,
  createdAt: string,
  active = false
): DeployDrawerVersion => ({
  id,
  name: id,
  author,
  authorAvatar: authorAvatars[author] ?? '',
  createdAt,
  active
})

const authGateway = (prefix: string): DeployDrawerDependency => ({
  key: `${prefix}:module-auth-gateway`,
  label: 'Module',
  name: 'auth-gateway',
  icon: 'az az-code',
  note: '',
  sharedWith: ['checkout-api', 'account-api'],
  total: 8,
  versions: [
    version('APICRFV0', 'Sam Lee', '2026-11-08T12:00:00Z', true),
    version('AQW6HBBH', 'Priya Patel', '2026-11-07T12:00:00Z'),
    version('ASA076RY', 'Chris Taylor', '2026-11-05T12:00:00Z')
  ]
})

const paymentsApi = (prefix: string): DeployDrawerDependency => ({
  key: `${prefix}:integration-payments-api`,
  label: 'Integration',
  name: 'payments-api',
  icon: 'az az-link',
  note: 'Not versioned. Deploys with its current settings.',
  sharedWith: [],
  total: 0,
  versions: []
})

const geoRedirect = (prefix: string, ready: boolean): DeployDrawerDependency => ({
  key: `${prefix}:module-geo-redirect`,
  label: 'Module',
  name: 'geo-redirect',
  icon: 'az az-code',
  note: '',
  sharedWith: [],
  buildHref: '/modules/geo-redirect/versions',
  total: ready ? 11 : 0,
  versions: ready
    ? [
        version('AK16MQ4R', 'John Smith', '2026-11-08T12:00:00Z', true),
        version('ALF0CLL8', 'Sam Lee', '2026-11-06T12:00:00Z'),
        version('AMSU2H1P', 'Priya Patel', '2026-11-06T12:00:00Z')
      ]
    : []
})

const sampleDependenciesByVersion = (id: string): DeployDrawerDependency[] => {
  const prefix = `service@${id}`
  return [authGateway(prefix), geoRedirect(prefix, id !== 'AG1VVDJP'), paymentsApi(prefix)]
}

const dependencyResources: Omit<DeployDrawerResource, 'dependencies'>[] = [
  {
    key: 'service',
    label: 'Service',
    name: 'web-app',
    icon: 'az az-server',
    note: '',
    total: 6,
    versions: [
      version('AEO25I38', 'Sam Lee', '2026-11-09T12:00:00Z', true),
      version('AG1VVDJP', 'Priya Patel', '2026-11-07T12:00:00Z'),
      version('AHFPL906', 'Chris Taylor', '2026-11-07T12:00:00Z'),
      version('AITJB4GN', 'Riley Carter', '2026-11-06T12:00:00Z'),
      version('AK7D0ZX4', 'Ethan Brooks', '2026-11-04T12:00:00Z')
    ],
    owner: true
  },
  {
    key: 'config',
    label: 'Resource',
    name: 'web-app-config',
    icon: 'az az-box',
    note: '',
    total: 2,
    versions: [
      version('AB3K9QX2', 'Riley Carter', '2026-11-08T12:00:00Z', true),
      version('AC71ZT0M', 'Jordan Kim', '2026-11-02T12:00:00Z')
    ],
    owner: true
  }
]

export const sampleDependencyResources = (serviceVersion: string): DeployDrawerResource[] =>
  dependencyResources.map((row) => ({
    ...row,
    dependencies: row.key === 'service' ? sampleDependenciesByVersion(serviceVersion) : []
  }))

export const sampleProjectResources: DeployDrawerResource[] = [
  {
    key: 'service',
    label: 'Service',
    name: 'project-01-web',
    icon: 'az az-server',
    note: '',
    total: 12,
    versions: [
      {
        id: 'AWPT11GA',
        name: 'AWPT11GA',
        author: 'Taylor Reed',
        authorAvatar: rileyCarterAvatar,
        createdAt: '2026-11-09T15:00:00Z',
        active: true
      },
      {
        id: 'AY3MQWWR',
        name: 'AY3MQWWR',
        author: 'John Smith',
        authorAvatar: johnSmithAvatar,
        createdAt: '2026-11-08T12:00:00Z'
      },
      {
        id: 'AZHGGSD8',
        name: 'AZHGGSD8',
        author: 'Sam Lee',
        authorAvatar: samLeeAvatar,
        createdAt: '2026-11-06T12:00:00Z'
      },
      {
        id: 'A1VA6NTP',
        name: 'A1VA6NTP',
        author: 'Priya Patel',
        authorAvatar: priyaPatelAvatar,
        createdAt: '2026-11-06T12:00:00Z'
      },
      {
        id: 'A393WJA6',
        name: 'A393WJA6',
        author: 'Chris Taylor',
        authorAvatar: chrisTaylorAvatar,
        createdAt: '2026-11-04T12:00:00Z'
      }
    ],
    owner: true,
    dependencies: [
      {
        key: 'service@AWPT11GA:module-image-optimizer',
        label: 'Module',
        name: 'image-optimizer',
        icon: 'az az-code',
        note: '',
        total: 6,
        versions: [
          {
            id: 'ATNSEE8Y',
            name: 'ATNSEE8Y',
            author: 'Taylor Reed',
            authorAvatar: rileyCarterAvatar,
            createdAt: '2026-11-08T12:00:00Z'
          },
          {
            id: 'AV1M49PF',
            name: 'AV1M49PF',
            author: 'John Smith',
            authorAvatar: johnSmithAvatar,
            createdAt: '2026-11-07T12:00:00Z'
          },
          {
            id: 'AWFFU55W',
            name: 'AWFFU55W',
            author: 'Sam Lee',
            authorAvatar: samLeeAvatar,
            createdAt: '2026-11-06T12:00:00Z'
          },
          {
            id: 'AXT9K0MD',
            name: 'AXT9K0MD',
            author: 'Priya Patel',
            authorAvatar: priyaPatelAvatar,
            createdAt: '2026-11-04T12:00:00Z'
          },
          {
            id: 'AZ739W2U',
            name: 'AZ739W2U',
            author: 'Chris Taylor',
            authorAvatar: chrisTaylorAvatar,
            createdAt: '2026-11-04T12:00:00Z'
          }
        ]
      },
      {
        key: 'service@AWPT11GA:integration-search-index',
        label: 'Integration',
        name: 'search-index',
        icon: 'az az-link',
        note: '',
        total: 3,
        versions: [
          {
            id: 'AHMVCHSJ',
            name: 'AHMVCHSJ',
            author: 'John Smith',
            authorAvatar: johnSmithAvatar,
            createdAt: '2026-11-08T12:00:00Z'
          },
          {
            id: 'AJ0P2D90',
            name: 'AJ0P2D90',
            author: 'Sam Lee',
            authorAvatar: samLeeAvatar,
            createdAt: '2026-11-06T12:00:00Z'
          },
          {
            id: 'AKEIS8PH',
            name: 'AKEIS8PH',
            author: 'Priya Patel',
            authorAvatar: priyaPatelAvatar,
            createdAt: '2026-11-06T12:00:00Z'
          }
        ]
      }
    ]
  },
  {
    key: 'storage',
    label: 'Storage',
    name: 'project-01-storage',
    icon: 'az az-database',
    note: 'Not versioned',
    total: 0,
    versions: [],
    owner: false,
    dependencies: []
  }
]

/** An environment of the Project variant, with the Deployment Settings it goes live with. */
export interface DeployDrawerProjectEnvironment extends DeployDrawerEnvironment {
  /** The Deployment Settings and the projects that share them. */
  setting: { name: string; shared: boolean; projects: string[] }
}

export const sampleProjectEnvironments: DeployDrawerProjectEnvironment[] = [
  {
    name: 'Production',
    description: 'Live traffic. One version serves the domain, and deploying replaces it.',
    tag: 'Last Used',
    setting: { name: 'shared-storefront', shared: true, projects: ['project-05', 'project-09'] }
  },
  {
    name: 'Preview',
    description:
      'Every other branch. Each version keeps its own URL, so a build can be read before it is live.',
    tag: '',
    setting: { name: 'project-01-preview', shared: false, projects: [] }
  }
]

export const sampleBoundProjects: DeployDrawerBoundProject[] = [
  {
    id: '1020655',
    name: 'project-01',
    domain: 'project-1.example.com',
    environment: 'Production'
  }
]

export const sampleServiceEnvironments: DeployDrawerEnvironment[] = [
  ...sampleEnvironments,
  {
    name: 'Stage',
    description: 'A rehearsal before Production. Each version keeps its own URL.',
    tag: ''
  }
]

export const sampleResourceDeployments: DeployDrawerEnvironment[] = [
  {
    name: 'web-app-production',
    description: 'Serves app.example.com. Deploying replaces the version it runs.',
    tag: 'Last Used'
  },
  {
    name: 'web-app-staging',
    description: 'Serves staging.example.com, a rehearsal before production.',
    tag: ''
  }
]

export const sampleTargetsByEnvironment: Record<string, DeployDrawerTarget[]> = {
  Production: [
    {
      id: 'shared-storefront',
      name: 'shared-storefront',
      environments: 'Production and Preview, 3 projects'
    },
    { id: 'storefront-cache', name: 'storefront-cache', environments: 'Production, 2 projects' },
    { id: 'storefront-waf', name: 'storefront-waf', environments: 'Production, 1 project' }
  ],
  Preview: [{ id: 'web-app-preview', name: 'web-app-preview', environments: 'Preview, 1 project' }]
}
