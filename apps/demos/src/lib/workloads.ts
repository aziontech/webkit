import type { StatusIndicatorSeverity } from '@aziontech/ui/status-indicator'
import type { TagSeverity } from '@aziontech/ui/tag'
import { toast } from '@aziontech/ui/toast'
import { ref } from 'vue'

import { account } from './navigation'

export type WorkloadStatus = 'Live' | 'Inactive'

export type WorkloadEnvironment = 'Production' | 'Preview'

export interface WorkloadHealth {
  severity: StatusIndicatorSeverity
  label: string
}

export interface Workload {
  id: string
  name: string
  domain: string
  domains: string[]
  status: WorkloadStatus
  environment: WorkloadEnvironment
  owner: string
  createdAt: Date
  modifiedAt: Date
  origin: string
  cacheHitRatio: string
  region: string
  lastDeployment: string
  health: WorkloadHealth
  firewall: string
  errorPage: string
}

export type WorkloadBindings = Pick<Workload, 'firewall' | 'errorPage' | 'origin'>

export type WorkloadDeploymentStatus = 'Ready' | 'Building' | 'Queued' | 'Error' | 'Draft'

export type WorkloadDeploymentType = 'Application' | 'Firewall' | 'Custom page'

export interface WorkloadDeployment {
  id: string
  version: string
  current: boolean
  status: WorkloadDeploymentStatus
  duration: string
  type: WorkloadDeploymentType
  environment: WorkloadEnvironment
  author: string
  deployedAt: Date
}

const REFERENCE = Date.now()
const HOUR = 3_600_000
const DAY = 24 * HOUR

type Seed = {
  name: string
  domains: string[]
  aliases?: number
  status?: WorkloadStatus
  environment?: WorkloadEnvironment
  owner: string
  age: number
  origin: string
  cacheHitRatio: string
  region: string
  health?: WorkloadHealth
  firewall?: string
}

const TIME = new Intl.DateTimeFormat('en-US', {
  hour: '2-digit',
  minute: '2-digit',
  hourCycle: 'h23'
})
const DATE = new Intl.DateTimeFormat('en-US', { dateStyle: 'medium' })

export function deploymentLabel(at: Date): string {
  const today = new Date().toDateString() === at.toDateString()
  return today ? `Today, ${TIME.format(at)}` : DATE.format(at)
}

const HEALTHY: WorkloadHealth = { severity: 'success', label: 'Healthy' }
const NOT_SERVING: WorkloadHealth = { severity: 'neutral', label: 'Not serving traffic' }

const SEEDS: Seed[] = [
  {
    name: 'storefront',
    domains: ['www.example.com', 'shop.example.com'],
    owner: 'Amy Chen',
    age: 2 * HOUR,
    origin: 'api.example.com',
    cacheHitRatio: '91%',
    region: 'US East (Washington)',
    health: { severity: 'danger', label: 'Errors above 30%' },
    firewall: 'storefront-protection'
  },
  {
    name: 'acme-store',
    domains: ['store.example.com'],
    aliases: 6,
    owner: 'Jane Doe',
    age: 9 * HOUR,
    origin: 'origin.example.com',
    cacheHitRatio: '94%',
    region: 'US East (Washington)'
  },
  {
    name: 'checkout-api',
    domains: ['checkout.example.com', 'pay.example.com'],
    owner: 'Alex Morgan',
    age: 3 * DAY,
    origin: 'payments.example.com',
    cacheHitRatio: '12%',
    region: 'US West (Oregon)',
    health: { severity: 'warning', label: 'Latency above 400 ms' },
    firewall: 'api-hardening'
  },
  {
    name: 'docs-site',
    domains: ['docs.example.com'],
    owner: 'Sam Lee',
    age: 5 * DAY,
    origin: 'docs-origin.example.com',
    cacheHitRatio: '98%',
    region: 'South America (São Paulo)'
  },
  {
    name: 'site-assets',
    domains: ['assets.example.com'],
    aliases: 24,
    owner: 'Priya Patel',
    age: 8 * DAY,
    origin: 'site-assets.example.com',
    cacheHitRatio: '99%',
    region: 'Europe (Frankfurt)'
  },
  {
    name: 'auth-gateway',
    domains: ['login.example.com', 'id.example.com'],
    owner: 'John Smith',
    age: 12 * DAY,
    origin: 'auth.example.com',
    cacheHitRatio: '4%',
    region: 'US East (Washington)',
    firewall: 'api-hardening'
  },
  {
    name: 'media-delivery',
    domains: ['media.example.com'],
    aliases: 11,
    owner: 'Jane Doe',
    age: 16 * DAY,
    origin: 'media-origin.example.com',
    cacheHitRatio: '97%',
    region: 'Asia Pacific (Tokyo)'
  },
  {
    name: 'staging-storefront',
    domains: ['staging.example.com'],
    environment: 'Preview',
    owner: 'Amy Chen',
    age: 19 * DAY,
    origin: 'staging-api.example.com',
    cacheHitRatio: '72%',
    region: 'US East (Washington)'
  },
  {
    name: 'image-optimizer',
    domains: ['images.example.com'],
    aliases: 3,
    owner: 'Sam Lee',
    age: 24 * DAY,
    origin: 'images-origin.example.com',
    cacheHitRatio: '95%',
    region: 'Europe (Frankfurt)'
  },
  {
    name: 'status-page',
    domains: ['status.example.com'],
    owner: 'Alex Morgan',
    age: 31 * DAY,
    origin: 'status-origin.example.com',
    cacheHitRatio: '88%',
    region: 'US West (Oregon)'
  },
  {
    name: 'partner-portal',
    domains: ['partners.example.com', 'partners.example.org'],
    owner: 'Priya Patel',
    age: 38 * DAY,
    origin: 'portal.example.com',
    cacheHitRatio: '63%',
    region: 'South America (São Paulo)'
  },
  {
    name: 'search-api',
    domains: ['search.example.com'],
    owner: 'John Smith',
    age: 45 * DAY,
    origin: 'search-origin.example.com',
    cacheHitRatio: '41%',
    region: 'US East (Washington)'
  },
  {
    name: 'blog',
    domains: ['blog.example.com'],
    owner: 'Jane Doe',
    age: 57 * DAY,
    origin: 'blog-origin.example.com',
    cacheHitRatio: '96%',
    region: 'Europe (Frankfurt)'
  },
  {
    name: 'legacy-redirects',
    domains: ['old.example.com'],
    aliases: 2,
    status: 'Inactive',
    owner: 'Alex Morgan',
    age: 74 * DAY,
    origin: 'redirects.example.com',
    cacheHitRatio: '0%',
    region: 'US East (Washington)'
  },
  {
    name: 'mobile-api',
    domains: ['m.example.com', 'app.example.com'],
    status: 'Inactive',
    environment: 'Preview',
    owner: 'Sam Lee',
    age: 90 * DAY,
    origin: 'mobile-origin.example.com',
    cacheHitRatio: '0%',
    region: 'Asia Pacific (Tokyo)'
  }
]

function seed(entry: Seed, index: number): Workload {
  const [first] = entry.domains
  const host = first.replace(/\.example\.\w+$/, '')
  const aliases = Array.from(
    { length: entry.aliases ?? 0 },
    (_, n) => `${host}-${String(n + 1).padStart(2, '0')}.example.com`
  )
  const status = entry.status ?? 'Live'
  return {
    id: String(1020482 + (index + 1) * 2173),
    name: entry.name,
    domain: first,
    domains: [...entry.domains, ...aliases],
    status,
    environment: entry.environment ?? 'Production',
    owner: entry.owner,
    createdAt: new Date(REFERENCE - entry.age - 45 * DAY),
    modifiedAt: new Date(REFERENCE - entry.age),
    origin: entry.origin,
    cacheHitRatio: entry.cacheHitRatio,
    region: entry.region,
    lastDeployment: deploymentLabel(new Date(REFERENCE - entry.age)),
    health: entry.health ?? (status === 'Live' ? HEALTHY : NOT_SERVING),
    firewall: entry.firewall ?? '',
    errorPage: ''
  }
}

export const workloads = ref<Workload[]>(SEEDS.map(seed))

export const workloadEnvironments: { name: WorkloadEnvironment; policy: string }[] = [
  { name: 'Production', policy: 'Single' },
  { name: 'Preview', policy: 'Versioned' }
]

export interface WorkloadDeploymentSetting {
  name: string
  workloads: string[]
  bindingPolicy: 'Strict' | 'Flexible'
  deploymentPolicy: 'Single' | 'Versioned'
  canary: boolean
  skewProtection: boolean
}

const NAMED_SETTINGS: WorkloadDeploymentSetting[] = [
  {
    name: 'acme-storefront',
    workloads: ['storefront', 'acme-store', 'image-optimizer'],
    bindingPolicy: 'Strict',
    deploymentPolicy: 'Single',
    canary: true,
    skewProtection: true
  },
  {
    name: 'acme-api',
    workloads: ['checkout-api', 'auth-gateway', 'search-api', 'mobile-api'],
    bindingPolicy: 'Strict',
    deploymentPolicy: 'Single',
    canary: true,
    skewProtection: false
  },
  {
    name: 'acme-preview',
    workloads: ['staging-storefront'],
    bindingPolicy: 'Flexible',
    deploymentPolicy: 'Versioned',
    canary: false,
    skewProtection: true
  }
]

export function workloadDeploymentSetting(
  name: string,
  environment: string
): WorkloadDeploymentSetting {
  if (environment === 'Preview') {
    const preview = NAMED_SETTINGS.find((setting) => setting.name === 'acme-preview')
    if (preview) return preview
  }
  const named = NAMED_SETTINGS.find((setting) => setting.workloads.includes(name))
  if (named) return named
  const claimed = new Set(NAMED_SETTINGS.flatMap((setting) => setting.workloads))
  return {
    name: 'azion-default',
    workloads: workloads.value.map((item) => item.name).filter((item) => !claimed.has(item)),
    bindingPolicy: 'Strict',
    deploymentPolicy: 'Single',
    canary: false,
    skewProtection: false
  }
}

const AUTHORS = ['Amy Chen', 'Jane Doe', 'Alex Morgan', 'Sam Lee', 'Priya Patel', 'John Smith']

const DEPLOYMENT_TYPES: WorkloadDeploymentType[] = ['Application', 'Firewall', 'Custom page']

const DEPLOYMENT_STATUSES: WorkloadDeploymentStatus[][] = [
  ['Ready', 'Ready', 'Building', 'Ready'],
  ['Ready', 'Error', 'Ready', 'Queued'],
  ['Ready', 'Draft', 'Error', 'Ready']
]

const DURATIONS = ['99s', '1m 12s', '58s', '72s', '41s', '1m 04s']

function deploymentEnvironment(
  workload: Workload,
  index: number,
  slot: number
): WorkloadEnvironment {
  if (slot === 0 && index % 2 === 1) return 'Preview'
  if (slot === 1 && index % 3 === 0) return 'Preview'
  return workload.environment
}

function history(workload: Workload, index: number): WorkloadDeployment[] {
  const rows = DEPLOYMENT_TYPES.map((type, slot): WorkloadDeployment => {
    const status = DEPLOYMENT_STATUSES[slot][(index + slot) % DEPLOYMENT_STATUSES[slot].length]
    return {
      id: `dep-${workload.id}-${slot + 1}`,
      version: String(1200000000 + Number(workload.id) * 13 + slot * 7),
      current: false,
      status,
      duration: status === 'Ready' ? DURATIONS[(index + slot) % DURATIONS.length] : '',
      type,
      environment: deploymentEnvironment(workload, index, slot),
      author: slot === 0 ? workload.owner : AUTHORS[(index + slot) % AUTHORS.length],
      deployedAt: new Date(workload.modifiedAt.getTime() - slot * 11 * HOUR)
    }
  })
  if (workload.status !== 'Live') return rows
  const promoted = rows.findIndex(
    (row) => row.status === 'Ready' && row.environment === 'Production'
  )
  return rows.map((row, slot) => (slot === promoted ? { ...row, current: true } : row))
}

const deploymentsByName = ref<Record<string, WorkloadDeployment[]>>(
  Object.fromEntries(workloads.value.map((item, index) => [item.name, history(item, index)]))
)

export function workloadDeployments(name: string): WorkloadDeployment[] {
  return deploymentsByName.value[name] ?? []
}

let nextDeploymentVersion = 1290000000

export function recordDeployment(
  name: string,
  environment: WorkloadEnvironment,
  author: string,
  bindings: Partial<WorkloadBindings> = {}
) {
  const now = new Date()
  const workload = findWorkload(name)
  const previous = workloadDeployments(name)
  nextDeploymentVersion += 7
  const row: WorkloadDeployment = {
    id: `dep-${workload?.id ?? name}-${previous.length + 1}`,
    version: String(nextDeploymentVersion),
    current: true,
    status: 'Ready',
    duration: DURATIONS[previous.length % DURATIONS.length],
    type: 'Application',
    environment,
    author,
    deployedAt: now
  }
  deploymentsByName.value = {
    ...deploymentsByName.value,
    [name]: [row, ...previous.map((item) => ({ ...item, current: false }))]
  }
  workloads.value = workloads.value.map((item) =>
    item.name === name
      ? {
          ...item,
          ...bindings,
          status: 'Live',
          owner: author,
          modifiedAt: now,
          lastDeployment: deploymentLabel(now),
          health: item.health.severity === 'neutral' ? HEALTHY : item.health
        }
      : item
  )
}

let nextId = 1060000

export const workloadStatusSeverity = (status: WorkloadStatus): TagSeverity =>
  status === 'Live' ? 'success' : 'neutral'

export function findWorkload(name: unknown): Workload | undefined {
  return workloads.value.find((item) => item.name === String(name))
}

export function cloneWorkload(name: string): Workload | undefined {
  const source = findWorkload(name)
  if (!source) return undefined
  const taken = new Set(workloads.value.map((item) => item.name))
  let copyName = `${source.name}-copy`
  for (let n = 2; taken.has(copyName); n += 1) copyName = `${source.name}-copy-${n}`
  nextId += 1
  const copy: Workload = {
    ...source,
    id: String(nextId),
    name: copyName,
    status: 'Inactive',
    createdAt: new Date(),
    modifiedAt: new Date(),
    lastDeployment: 'Never',
    health: NOT_SERVING
  }
  const index = workloads.value.findIndex((item) => item.name === name)
  workloads.value = [
    ...workloads.value.slice(0, index + 1),
    copy,
    ...workloads.value.slice(index + 1)
  ]
  return copy
}

export function deleteWorkload(name: string) {
  workloads.value = workloads.value.filter((item) => item.name !== name)
  const { [name]: _removed, ...rest } = deploymentsByName.value
  deploymentsByName.value = rest
}

export function renameWorkload(name: string, next: string, active: boolean) {
  workloads.value = workloads.value.map((item) =>
    item.name === name
      ? {
          ...item,
          name: next,
          status: active ? 'Live' : 'Inactive',
          health: active
            ? item.health.severity === 'neutral'
              ? HEALTHY
              : item.health
            : NOT_SERVING,
          modifiedAt: new Date()
        }
      : item
  )
  if (next === name) return
  const { [name]: rows = [], ...rest } = deploymentsByName.value
  deploymentsByName.value = { ...rest, [next]: rows }
}

const DEPLOY_MS = 2400
const deploying = new Set<string>()

export function deployWorkload(name: string) {
  const workload = findWorkload(name)
  if (!workload || deploying.has(name)) return
  deploying.add(name)
  const id = `workload-deploy-${name}`
  toast.loading(`Deploying ${name}…`, {
    id,
    description: 'It keeps running if you leave this page.'
  })
  setTimeout(() => {
    deploying.delete(name)
    recordDeployment(name, workload.environment, account.name)
    const count = workload.domains.length
    toast.success(`${name} is live.`, {
      id,
      description:
        count === 1
          ? `Serving ${workload.domain}.`
          : `Serving ${workload.domain} and ${count - 1} more ${count === 2 ? 'domain' : 'domains'}.`,
      closable: true
    })
  }, DEPLOY_MS)
}
