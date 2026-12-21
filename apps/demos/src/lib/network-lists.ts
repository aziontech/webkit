import { ref } from 'vue'

import type { CreateWizardSubmission } from '../blocks/create-wizard.vue'
import { sampleNetworkLists } from '../blocks/view-network-lists.sample'
import type { NetworkList } from '../blocks/view-network-lists.vue'
import { account } from './store'

export const networkLists = ref<NetworkList[]>(
  sampleNetworkLists.map((list) => ({ ...list, entries: [...list.entries] }))
)

let nextId = 8000

export function findNetworkList(id: unknown): NetworkList | undefined {
  return networkLists.value.find((list) => list.id === String(id))
}

export function cloneNetworkList(id: string): NetworkList | undefined {
  const source = findNetworkList(id)
  if (!source) return undefined
  const taken = new Set(networkLists.value.map((list) => list.name))
  let name = `${source.name} copy`
  for (let n = 2; taken.has(name); n += 1) name = `${source.name} copy ${n}`
  nextId += 1
  const copy: NetworkList = {
    ...source,
    id: String(nextId),
    name,
    entries: [...source.entries],
    modifiedAt: new Date(),
    modifiedBy: account.name
  }
  const index = networkLists.value.findIndex((list) => list.id === id)
  networkLists.value = [
    ...networkLists.value.slice(0, index + 1),
    copy,
    ...networkLists.value.slice(index + 1)
  ]
  return copy
}

export function createNetworkList(values: CreateWizardSubmission): NetworkList {
  nextId += 1
  const created: NetworkList = {
    id: String(nextId),
    name: values.name,
    type: values.type === 'ip_cidr' ? 'ip-cidr' : values.type,
    entries: values.items.split('\n'),
    active: true,
    modifiedAt: new Date(),
    modifiedBy: account.name
  }
  networkLists.value = [created, ...networkLists.value]
  return created
}

export function deleteNetworkList(id: string) {
  networkLists.value = networkLists.value.filter((list) => list.id !== id)
}
