import { computed } from 'vue'

import { sampleCertificates, sampleEnvironments } from '../blocks/create-drawer.sample'
import type { CreateDrawerSubmission, CreateDrawerValues } from '../blocks/create-drawer.vue'
import { type AccountDomain, domains, removeDomain } from './products'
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
  name: string
  dnssec: boolean
  tags: string[]
}

const CREATED_AT = new Date(Date.UTC(2026, 9, 2, 14, 30))

const MODIFIED_AT = new Date(Date.UTC(2026, 10, 18, 9, 15))

const statusOf = (domain: AccountDomain): DomainStatus => {
  if (domain.active === false) return 'Inactive'
  return domain.environment ? 'Active' : 'Pending'
}

const records = computed<DomainRecord[]>(() =>
  domains.value.map((domain) => ({
    id: domain.id,
    domain: domain.domain,
    workload: domain.environment ? 'storefront' : '',
    certificate: domain.certificate,
    status: statusOf(domain),
    owner: account.name,
    createdAt: domain.createdAt ?? CREATED_AT,
    modifiedAt: domain.modifiedAt ?? MODIFIED_AT,
    name: domain.name ?? '',
    dnssec: domain.dnssec ?? false,
    tags: (domain.tags ?? []).map(({ key, value }) => (value ? `${key}: ${value}` : key))
  }))
)

export const findDomain = (id: string) => records.value.find((record) => record.id === id)

const FREE_CERTIFICATE = 'Managed'

export const domainDetails = (values: CreateDrawerSubmission) => {
  const environment = sampleEnvironments.find((row) => row.value === values.environment)
  return {
    domain: values.host,
    environment: environment?.label ?? values.environment,
    policy: environment?.deploymentPolicy === 'single_version' ? 'Single' : 'Versioned',
    certificate:
      (values.certificate &&
        sampleCertificates.find((row) => row.value === values.certificate)?.label) ||
      FREE_CERTIFICATE
  }
}

export const domainFormValues = (domain: AccountDomain): Partial<CreateDrawerValues> => ({
  kind: 'own',
  domain: domain.domain,
  environment: domain.environment,
  certificate:
    sampleCertificates.find((row) =>
      [row.label, row.subject].some((name) => name && name === domain.certificate)
    )?.value ?? ''
})

export { removeDomain }
