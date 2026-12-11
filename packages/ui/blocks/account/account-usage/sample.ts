import type { UsageLimit } from './account-usage.vue'

export const samplePlan = 'Pro'

export const sampleLimits: UsageLimit[] = [
  {
    id: 'application-requests',
    group: 'Build',
    label: 'Application requests',
    used: 6.2,
    included: 10,
    unit: 'M',
    overage: 'Then as low as $0.90 per 1M'
  },
  {
    id: 'function-compute',
    group: 'Build',
    label: 'Function compute time',
    used: 31.5,
    included: 50,
    unit: 'hours',
    overage: 'Then $0.18 per hour'
  },
  {
    id: 'firewall-requests',
    group: 'Secure',
    label: 'Firewall requests',
    used: 82,
    included: 100,
    unit: 'M',
    overage: 'Then as low as $0.30 per 1M'
  },
  {
    id: 'object-storage',
    group: 'Store',
    label: 'Object Storage',
    used: 88,
    included: 100,
    unit: 'GB',
    overage: 'Then as low as $0.021 per GB-month'
  },
  {
    id: 'sql-storage',
    group: 'Store',
    label: 'SQL Database storage',
    used: 0.41,
    included: 1,
    unit: 'GB',
    overage: 'Then $0.75 per GB-month'
  },
  {
    id: 'events-storage',
    group: 'Observe',
    label: 'Real-Time Events storage',
    used: 2.3,
    included: 10,
    unit: 'GB',
    overage: 'Then $0.10 per GB-month'
  }
]
