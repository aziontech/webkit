import type {
  DetailEnvironmentProps,
  DetailEnvironmentRecord,
  EnvironmentDeployment,
  EnvironmentDomain
} from './detail-environment.vue'

const at = (month: number, day: number, hour: number, minute = 0) =>
  new Date(Date.UTC(2026, month, day, hour, minute))

export const sampleEnvironment: DetailEnvironmentRecord = {
  id: '4417203',
  name: 'staging',
  description: 'Pre-release builds for the store, reviewed by the QA team before Production.',
  service: { id: '1020655', name: 'acme-store' },
  deploymentSetting: { id: '88120', name: 'acme-store-build' },
  deploymentPolicy: 'versioned_urls',
  robotsPolicy: 'noindex',
  ipAllowlist: ['203.0.113.0/24', '198.51.100.24'],
  branchTracking: { mode: 'branch_is', branch: 'develop' },
  createdAt: at(8, 14, 10, 20),
  createdBy: 'Jane Doe'
}

export const sampleEnvironmentNames = ['production', 'staging', 'preview']

export const sampleDeployments: EnvironmentDeployment[] = [
  {
    id: 'dpl-7731',
    version: 'AZ4K9QPL',
    status: 'running',
    current: false,
    duration: '',
    author: 'Sam Lee',
    deployedAt: at(10, 9, 15, 42)
  },
  {
    id: 'dpl-7724',
    version: 'AZ4K2MNB',
    status: 'success',
    current: true,
    duration: '1m 48s',
    author: 'Priya Patel',
    deployedAt: at(10, 9, 11, 5)
  },
  {
    id: 'dpl-7719',
    version: 'AZ4JX7RC',
    status: 'error',
    current: false,
    duration: '42s',
    author: 'Priya Patel',
    deployedAt: at(10, 8, 17, 30)
  },
  {
    id: 'dpl-7702',
    version: 'AZ4JQ3TD',
    status: 'success',
    current: false,
    duration: '1m 55s',
    author: 'Alex Morgan',
    deployedAt: at(10, 6, 9, 12)
  }
]

export const sampleDomains: EnvironmentDomain[] = [
  {
    id: 'dom-501',
    name: 'staging.example.com',
    certificate: 'Azion managed (Let’s Encrypt)',
    status: 'active'
  },
  {
    id: 'dom-502',
    name: 'qa.example.com',
    certificate: 'acme-wildcard-2026',
    status: 'pending'
  }
]

export const sampleEnvironmentPage = {
  environment: sampleEnvironment,
  deployments: sampleDeployments,
  domains: sampleDomains,
  environmentNames: sampleEnvironmentNames
} satisfies DetailEnvironmentProps
