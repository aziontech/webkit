import { computed } from 'vue'

import { domains, removeDomain } from './products'
import { account } from './store'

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

const CREATED_AT = new Date(Date.UTC(2026, 9, 2, 14, 30))

const MODIFIED_AT = new Date(Date.UTC(2026, 10, 18, 9, 15))

const records = computed<DomainRecord[]>(() =>
  domains.value.map((domain) => ({
    id: domain.id,
    domain: domain.domain,
    workload: domain.environment ? 'storefront' : '',
    certificate: domain.certificate,
    status: domain.environment ? 'Active' : 'Pending',
    owner: account.name,
    createdAt: CREATED_AT,
    modifiedAt: MODIFIED_AT
  }))
)

export const findDomain = (id: string) => records.value.find((record) => record.id === id)

export { removeDomain }
