import { ref } from 'vue'

import {
  sampleRevocationListDetail,
  sampleRevocationListPem,
  sampleRevocationLists
} from '../blocks/view-revocation-lists.sample'
import type {
  RevocationList,
  RevocationListDetail,
  RevocationListValues
} from '../blocks/view-revocation-lists.vue'
import { downloadFile } from './download'
import type { Resource } from './store'

export const revocationLists = ref<RevocationList[]>(
  sampleRevocationLists.map((list) => ({ ...list, usedBy: [...list.usedBy] }))
)

let nextId = 7120400

const pems = new Map<string, string>()

function revocationListPem(id: string): string {
  return pems.get(id) ?? sampleRevocationListPem
}

export function downloadRevocationList(list: RevocationList): string {
  const filename = `${list.name}.pem`
  downloadFile(filename, revocationListPem(list.id), 'application/x-pem-file')
  return filename
}

export function findRevocationList(id: unknown): RevocationList | undefined {
  return revocationLists.value.find((list) => list.id === String(id))
}

export function revocationListDetail(list: RevocationList): RevocationListDetail {
  if (list.id === sampleRevocationListDetail.id) return { ...sampleRevocationListDetail, ...list }
  return {
    ...list,
    number: (Number(list.id) % 256).toString(16).toUpperCase(),
    revoked: sampleRevocationListDetail.revoked.slice(0, list.revokedCount)
  }
}

export function createRevocationList(values: RevocationListValues): RevocationList {
  nextId += 1
  const list: RevocationList = {
    id: String(nextId),
    name: values.name,
    issuer: values.issuer,
    lastUpdate: values.lastUpdate,
    nextUpdate: values.nextUpdate,
    revokedCount: values.revokedCount,
    usedBy: [],
    modifiedAt: new Date(),
    modifiedBy: 'Amy Chen'
  }
  revocationLists.value = [list, ...revocationLists.value]
  pems.set(list.id, values.pem)
  return list
}

export function replaceRevocationList(id: string, values: RevocationListValues) {
  pems.set(id, values.pem)
  revocationLists.value = revocationLists.value.map((list) =>
    list.id === id
      ? {
          ...list,
          issuer: values.issuer,
          lastUpdate: values.lastUpdate,
          nextUpdate: values.nextUpdate,
          revokedCount: values.revokedCount,
          modifiedAt: new Date(),
          modifiedBy: 'Amy Chen'
        }
      : list
  )
}

export function deleteRevocationList(id: string) {
  pems.delete(id)
  revocationLists.value = revocationLists.value.filter((list) => list.id !== id)
}

export function findWorkload(id: unknown): Resource | undefined {
  for (const list of revocationLists.value) {
    const workload = list.usedBy.find((item) => item.id === String(id))
    if (!workload) continue
    const domain = `${workload.name}.example.com`
    return {
      id: workload.id,
      name: workload.name,
      domain,
      domains: [domain],
      status: 'Live',
      owner: list.modifiedBy,
      modifiedAt: list.modifiedAt,
      createdAt: list.modifiedAt,
      dnssec: false,
      deployed: true,
      workload: true
    }
  }
  return undefined
}
