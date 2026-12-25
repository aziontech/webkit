import { ref } from 'vue'

import { resourceVersions, sampleService, serviceTopology } from '../blocks/detail-resource.sample'
import type { ServiceSummary } from '../blocks/detail-resource-service-summary-card.vue'
import { type DeployableDomainRow, sampleDeployableResource } from '../blocks/edit-resource.sample'
import type { DeployableResourceRecord } from '../blocks/edit-resource.use-deployable-settings'
import { addDeployment } from './products'
import { findProjectRecord, servingDeployment } from './resource-tabs'
import type { Resource } from './store'

export interface ServiceRecord extends DeployableResourceRecord {
  id: string
  resourceId: string
  author: string
  authorAvatar?: string
  createdAt: string | Date
  bindings: Record<string, string>
}

const generatedRow = (domain: string): DeployableDomainRow => ({
  id: domain,
  domain,
  environment: 'Production',
  policy: 'Single',
  certificate: 'Platform (free)',
  generated: true
})

const customRow = (domain: string): DeployableDomainRow => ({
  ...generatedRow(domain),
  certificate: 'Managed',
  generated: false
})

const settings = () => structuredClone(sampleDeployableResource)

const services = ref<ServiceRecord[]>([
  {
    ...settings(),
    id: sampleService.id,
    name: serviceTopology.service.title,
    domains: sampleService.domains.map(generatedRow),
    resourceId: '1170472732',
    author: sampleService.author,
    authorAvatar: sampleService.authorAvatar,
    createdAt: sampleService.createdAt,
    bindings: { policy: '', errorPage: '', origin: 'web-app-storage' }
  },
  {
    ...settings(),
    id: '1784675753',
    name: 'web-app',
    domains: [
      ...['web-app-7f3a.example.net', 'web-app-main.example.net'].map(generatedRow),
      customRow('www.example.com')
    ],
    resourceId: '1784552864',
    author: 'Jane Doe',
    createdAt: new Date(Date.UTC(2026, 9, 14, 9, 20)),
    bindings: { policy: 'production-policy', errorPage: 'Branded 404', origin: 'assets-storage' }
  },
  {
    ...settings(),
    id: '1482736015',
    name: 'web-app-next',
    domains: ['web-app-k3x9q2.example.com', 'web-app-k3x9q2-main.example.com'].map(generatedRow),
    resourceId: '1020880',
    author: 'Sam Lee',
    createdAt: new Date(Date.UTC(2026, 10, 9, 16, 5)),
    bindings: { policy: 'api-hardening', errorPage: '', origin: 'uploads' }
  }
])

export function findService(key: unknown): ServiceRecord | undefined {
  const wanted = String(key)
  return services.value.find((item) => item.id === wanted || item.name === wanted)
}

function patchService(id: string, patch: Partial<ServiceRecord>) {
  services.value = services.value.map((item) => (item.id === id ? { ...item, ...patch } : item))
}

export const serviceOfResource = (resourceId: string): ServiceRecord | undefined =>
  services.value.find((item) => item.resourceId === resourceId)

export function saveServiceSettings(id: string, values: DeployableResourceRecord) {
  patchService(id, { ...values, name: values.name.trim() })
}

export function addServiceDomain(id: string, domain: string) {
  const service = findService(id)
  if (service) patchService(id, { domains: [...service.domains, customRow(domain)] })
}

export function removeService(id: string) {
  services.value = services.value.filter((item) => item.id !== id)
}

export const serviceResource = (service: ServiceRecord): Resource | undefined =>
  findProjectRecord(service.resourceId)

export function deployService(id: string, bindings: Record<string, string>) {
  const service = findService(id)
  const resource = service && serviceResource(service)
  if (!service || !resource) return
  patchService(id, { bindings: { ...service.bindings, ...bindings } })
  addDeployment(
    resource,
    servingDeployment(resource)?.version ??
      resourceVersions.find((row) => row.state === 'active')?.name ??
      ''
  )
}

export const domainNames = (service: ServiceRecord, generated: boolean) =>
  service.domains.filter((row) => row.generated === generated).map((row) => row.domain)

export const serviceSummary = (service: ServiceRecord): ServiceSummary => ({
  id: service.id,
  domains: domainNames(service, true),
  customDomains: domainNames(service, false),
  environments: sampleService.environments,
  author: service.author,
  authorAvatar: service.authorAvatar,
  createdAt: service.createdAt,
  active: service.active,
  deploymentSetting: sampleService.deploymentSetting
})
