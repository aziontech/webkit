import { reactive, ref } from 'vue'

import { sampleResources } from '../blocks/table-view.sample'
import type { TableViewResource } from '../blocks/table-view.vue'

export type Resource = TableViewResource & {
  createdAt: Date
  dnssec: boolean
  deployed: boolean
}

export const account = reactive({ name: 'Amy Chen', email: 'amy.chen@example.com' })

const CREATOR = account.name

export const resources = ref<Resource[]>(
  sampleResources.map((resource, index) => ({
    ...resource,
    domains: [...resource.domains],
    createdAt: resource.modifiedAt,
    dnssec: index % 2 === 1,
    deployed: true
  }))
)

let nextId = 1030000

export function findResource(id: unknown): Resource | undefined {
  return resources.value.find((item) => item.id === String(id))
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
    deployed: false
  }
  resources.value = [resource, ...resources.value]
  return resource
}

export function cloneResource(id: string): Resource | undefined {
  const source = findResource(id)
  if (!source) return undefined
  const taken = new Set(resources.value.map((item) => item.name))
  let name = `${source.name}-copy`
  for (let n = 2; taken.has(name); n += 1) name = `${source.name}-copy-${n}`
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

export function updateResource(id: string, patch: Partial<Resource>) {
  resources.value = resources.value.map((item) =>
    item.id === id ? { ...item, ...patch, modifiedAt: new Date() } : item
  )
}

export function deleteResource(id: string) {
  resources.value = resources.value.filter((item) => item.id !== id)
}
