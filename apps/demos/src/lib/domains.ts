import { ref } from 'vue'

import { sampleCertificates } from '../blocks/create-drawer.sample'
import { account } from './navigation'
import { workloads } from './workloads'

export type DomainStatus = 'Active' | 'Pending' | 'Inactive'

export interface DomainRecord {
  id: string
  domain: string
  workload: string
  certificate: string
  status: DomainStatus
  owner: string
  createdAt: Date
  modifiedAt: Date
}

const ALIAS = /-\d+\.example\.\w+$/

const AUTOMATIC = "Let's Encrypt (automatic)"

const UNISSUED = new Set(['shop.example.com', 'pay.example.com', 'id.example.com'])

export const certificateOf = (domain: string, workload: string, live: boolean) => {
  if (!live || UNISSUED.has(domain)) return ''
  if (domain.endsWith('.example.org')) return 'example.org'
  if (workload === 'checkout-api' || workload === 'auth-gateway') return AUTOMATIC
  return '*.example.com'
}

const seed = (): DomainRecord[] =>
  workloads.value.flatMap((workload, index) =>
    workload.domains
      .filter((domain) => !ALIAS.test(domain))
      .map((domain, position) => ({
        id: String(73_120 + index * 10 + position),
        domain,
        workload: workload.name,
        certificate: certificateOf(domain, workload.name, workload.status === 'Live'),
        status: workload.status === 'Live' ? 'Active' : 'Inactive',
        owner: workload.owner,
        createdAt: workload.createdAt,
        modifiedAt: workload.modifiedAt
      }))
  )

export const domains = ref<DomainRecord[]>(seed())

export function addDomain(input: { host: string; certificate: string }) {
  const record: DomainRecord = {
    id: String(Math.max(...domains.value.map((item) => Number(item.id))) + 1),
    domain: input.host,
    workload: '',
    certificate:
      sampleCertificates.find((item) => item.value && item.value === input.certificate)?.subject ??
      '',
    status: 'Pending',
    owner: account.name,
    createdAt: new Date(),
    modifiedAt: new Date()
  }
  domains.value = [record, ...domains.value]
  return record
}

export function removeDomain(id: string) {
  domains.value = domains.value.filter((item) => item.id !== id)
}

export const findDomain = (id: string) => domains.value.find((item) => item.id === id)
