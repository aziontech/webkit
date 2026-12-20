import { computed, reactive, ref } from 'vue'

import { sampleApplications, sampleWorkloads } from '../blocks/dashboard-home.sample'
import { serviceTopology, webAppResource } from '../blocks/detail-resource.sample'
import { sampleResources } from '../blocks/view-table.sample'
import type { TableViewResource } from '../blocks/view-table.vue'
import { uniqueCopyName } from './copy-name'

export type Resource = TableViewResource & {
  createdAt: Date
  dnssec: boolean
  deployed: boolean
  workload: boolean
}

export const account = reactive({ name: 'Amy Chen', email: 'amy.chen@example.com' })

const CREATOR = account.name

const topologyResource: Resource = {
  id: '1170472732',
  name: webAppResource.name,
  domain: webAppResource.domain,
  domains: [webAppResource.domain],
  status: 'Live',
  owner: webAppResource.createdBy,
  modifiedAt: webAppResource.createdAt,
  createdAt: webAppResource.createdAt,
  dnssec: false,
  deployed: true,
  workload: false
}

const WORKLOAD_IDS = new Set(sampleWorkloads.map((workload) => workload.id))

const seeded: Resource[] = [
  ...sampleResources.map((resource, index) => ({
    ...resource,
    domains: [...resource.domains],
    createdAt: resource.modifiedAt,
    dnssec: index % 2 === 1,
    deployed: true,
    workload: WORKLOAD_IDS.has(resource.id)
  })),
  topologyResource
]

const homeResource = (id: string, name: string): Resource => ({
  id,
  name,
  domain: `${name}.example.com`,
  domains: [`${name}.example.com`],
  status: 'Live',
  owner: webAppResource.createdBy,
  modifiedAt: webAppResource.createdAt,
  createdAt: webAppResource.createdAt,
  dnssec: false,
  deployed: true,
  workload: WORKLOAD_IDS.has(id)
})

const homeRecords = [
  ...sampleWorkloads,
  ...sampleApplications,
  { id: '1020880', name: 'analytics-app' }
]

export const resources = ref<Resource[]>([
  ...seeded,
  ...homeRecords
    .filter((record) => !seeded.some((item) => item.id === record.id))
    .map((record) => homeResource(record.id, record.name))
])

export const workloads = computed(() => resources.value.filter((item) => item.workload))

const SEEDED_IDS = new Set(resources.value.map((item) => item.id))

const RESOURCE_PATH = /^\/console\/(resources|workloads)\/([^/?#]+)(.*)$/

let nextId = 1030000

export function findResource(key: unknown): Resource | undefined {
  const wanted = String(key)
  return resources.value.find((item) => item.id === wanted || item.name === wanted)
}

export function liveResourcePath(url: string): string {
  const match = RESOURCE_PATH.exec(url)
  if (!match) return url
  const [, segment, id, rest] = match
  if (!SEEDED_IDS.has(id) || findResource(id)) return url
  const first = resources.value[0]
  return first ? `/console/${segment}/${first.id}${rest}` : `/console/${segment}`
}

export interface Service {
  id: string
  name: string
}

const services: Service[] = [
  {
    id: serviceTopology.service.fields.find((field) => field.label === 'ID')?.value ?? '',
    name: serviceTopology.service.title
  },
  { id: '1784675753', name: 'web-app' },
  { id: '1482736015', name: 'web-app' }
]

export function findService(key: unknown): Service | undefined {
  const wanted = String(key)
  return services.find((item) => item.id === wanted || item.name === wanted)
}

export function createResource(input: { name: string; domain: string; dnssec: boolean }) {
  nextId += 1
  const now = new Date()
  const resource: Resource = {
    id: String(nextId),
    name: input.name,
    domain: input.domain,
    domains: [input.domain],
    status: 'Inactive',
    owner: CREATOR,
    createdAt: now,
    modifiedAt: now,
    dnssec: input.dnssec,
    deployed: false,
    workload: true
  }
  resources.value = [resource, ...resources.value]
  return resource
}

export function cloneResource(id: string): Resource | undefined {
  const source = findResource(id)
  if (!source) return undefined
  const name = uniqueCopyName(
    source.name,
    resources.value.map((item) => item.name)
  )
  nextId += 1
  const now = new Date()
  const copy: Resource = {
    ...source,
    id: String(nextId),
    name,
    createdAt: now,
    modifiedAt: now,
    status: 'Inactive',
    deployed: false
  }
  const index = resources.value.findIndex((item) => item.id === id)
  resources.value = [
    ...resources.value.slice(0, index + 1),
    copy,
    ...resources.value.slice(index + 1)
  ]
  return copy
}

export function ensureResource(resource: Resource): Resource {
  const found = findResource(resource.id)
  if (found) return found
  resources.value = [...resources.value, { ...resource, domains: [...resource.domains] }]
  return resource
}

export function updateResource(id: string, patch: Partial<Resource>) {
  resources.value = resources.value.map((item) =>
    item.id === id ? { ...item, ...patch, modifiedAt: new Date() } : item
  )
}

export function deleteResource(id: string) {
  resources.value = resources.value.filter((item) => item.id !== id)
}
