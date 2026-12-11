import { ref } from 'vue'

import {
  sampleDeploymentFailedSteps,
  sampleDeploymentSteps
} from '../blocks/detail-deployment-logs.sample'
import type { DeploymentLogsStep } from '../blocks/detail-deployment-logs.vue'
import { sampleDomains } from '../blocks/detail-domains-card.sample'
import type { DomainsCardDomain } from '../blocks/detail-domains-card.vue'
import type { Deployment } from '../blocks/table-view.deployments'
import { sampleDeployments } from '../blocks/table-view.sample'
import { sampleApplications } from '../blocks/view-card.sample'
import type { CardViewApplication } from '../blocks/view-card.vue'
import {
  sampleConnector,
  sampleConnectors,
  sampleStorageConnector
} from '../blocks/view-connectors.sample'
import type { ViewConnectorsRecord } from '../blocks/view-connectors.vue'
import type { ViewConnectorsFormValues } from '../blocks/view-connectors-connector-form.vue'
import { sampleCustomPage, sampleCustomPages } from '../blocks/view-custom-pages.sample'
import type { ViewCustomPagesRecord } from '../blocks/view-custom-pages.vue'
import type { ViewCustomPagesFormValues } from '../blocks/view-custom-pages-custom-page-form.vue'
import { sampleSolution } from '../blocks/view-marketplace.sample'
import { account } from './store'

export const deployments = ref<Deployment[]>(sampleDeployments.map((row) => ({ ...row })))

export function findDeployment(id: unknown): Deployment | undefined {
  return deployments.value.find((row) => row.id === String(id))
}

export function deploymentSteps(deployment: Deployment): DeploymentLogsStep[] {
  if (deployment.status === 'Failed') return sampleDeploymentFailedSteps
  if (deployment.status === 'Ready') return sampleDeploymentSteps
  return []
}

export const applications = ref<CardViewApplication[]>(
  sampleApplications.map((application) => ({ ...application }))
)

export function findApplication(id: unknown): CardViewApplication | undefined {
  return applications.value.find((application) => application.id === String(id))
}

export function removeApplications(removed: CardViewApplication[]) {
  const ids = new Set(removed.map((application) => application.id))
  applications.value = applications.value.filter((application) => !ids.has(application.id))
}

export const domains = ref<DomainsCardDomain[]>(sampleDomains.map((domain) => ({ ...domain })))

export function addDomain(name: string) {
  domains.value = [
    ...domains.value,
    {
      id: `domain-${domains.value.length + 1}`,
      domain: name,
      environment: '',
      policy: '',
      certificate: 'Managed',
      generated: false
    }
  ]
}

export function removeDomain(id: string) {
  domains.value = domains.value.filter((domain) => domain.id !== id)
}

let nextId = 1750000

export const connectors = ref<ViewConnectorsRecord[]>(
  sampleConnectors.map((connector) => ({ ...connector, targets: [...connector.targets] }))
)

const connectorValues = ref<Record<string, ViewConnectorsFormValues>>({
  1742108: sampleConnector,
  1742115: sampleStorageConnector
})

export function findConnector(id: unknown): ViewConnectorsRecord | undefined {
  return connectors.value.find((connector) => connector.id === String(id))
}

function targetsOf(values: ViewConnectorsFormValues): string[] {
  if (values.type === 'storage') return [values.bucket]
  if (values.type === 'live_ingest') return [values.endpoint]
  return values.addresses.map((row) => row.address)
}

export function connectorFormValues(id: string): ViewConnectorsFormValues | undefined {
  const saved = connectorValues.value[id]
  if (saved) return saved
  const record = findConnector(id)
  if (!record) return undefined
  return {
    ...sampleConnector,
    name: record.name,
    type: record.type,
    active: record.status === 'active',
    addresses:
      record.type === 'http'
        ? record.targets.map((address, index) => ({
            address,
            port: 443,
            role: index === 0 ? 'primary' : 'backup',
            weight: 1
          }))
        : [],
    bucket: record.type === 'storage' ? record.target : '',
    endpoint: record.type === 'live_ingest' ? record.target : '',
    loadBalancer: record.type === 'http' && record.targets.length > 1,
    hostHeader: record.type === 'http' ? record.target : ''
  }
}

export function saveConnector(id: string | null, values: ViewConnectorsFormValues): string {
  const targets = targetsOf(values)
  const fields = {
    name: values.name,
    type: values.type,
    status: values.active ? ('active' as const) : ('inactive' as const),
    target: targets[0] ?? '',
    targets,
    lastEditor: account.name,
    modifiedAt: new Date()
  }
  if (id) {
    connectors.value = connectors.value.map((row) => (row.id === id ? { ...row, ...fields } : row))
    connectorValues.value = { ...connectorValues.value, [id]: values }
    return id
  }
  nextId += 1
  const created = String(nextId)
  connectors.value = [{ id: created, ...fields }, ...connectors.value]
  connectorValues.value = { ...connectorValues.value, [created]: values }
  return created
}

export function removeConnector(id: string) {
  connectors.value = connectors.value.filter((row) => row.id !== id)
}

export const customPages = ref<ViewCustomPagesRecord[]>(
  sampleCustomPages.map((page) => ({ ...page, codes: [...page.codes] }))
)

const customPageValues = ref<Record<string, ViewCustomPagesFormValues>>({ 30418: sampleCustomPage })

export function findCustomPage(id: unknown): ViewCustomPagesRecord | undefined {
  return customPages.value.find((page) => page.id === String(id))
}

export function customPageFormValues(id: string): ViewCustomPagesFormValues | undefined {
  const saved = customPageValues.value[id]
  if (saved) return saved
  const record = findCustomPage(id)
  if (!record) return undefined
  return {
    name: record.name,
    active: record.status === 'active',
    pages: record.codes.map((code) => ({
      code,
      connector: record.connectorId,
      path: `/errors/${code}.html`,
      ttl: 0,
      responseCode: null
    }))
  }
}

export function saveCustomPage(id: string | null, values: ViewCustomPagesFormValues): string {
  const first = values.pages[0]?.connector ?? ''
  const fields = {
    name: values.name,
    status: values.active ? ('active' as const) : ('inactive' as const),
    codes: values.pages.map((page) => page.code),
    connector: findConnector(first)?.name ?? '',
    connectorId: first,
    lastEditor: account.name,
    modifiedAt: new Date()
  }
  if (id) {
    customPages.value = customPages.value.map((row) =>
      row.id === id ? { ...row, ...fields } : row
    )
    customPageValues.value = { ...customPageValues.value, [id]: values }
    return id
  }
  nextId += 1
  const created = String(nextId)
  customPages.value = [{ id: created, ...fields }, ...customPages.value]
  customPageValues.value = { ...customPageValues.value, [created]: values }
  return created
}

export function removeCustomPage(id: string) {
  customPages.value = customPages.value.filter((row) => row.id !== id)
}

export const solutions = [sampleSolution]

export function findSolution(id: unknown) {
  return solutions.find((solution) => solution.id === String(id))
}
