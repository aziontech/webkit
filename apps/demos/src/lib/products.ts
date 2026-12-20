import { ref } from 'vue'

import {
  sampleDeploymentFailedSteps,
  sampleDeploymentSteps
} from '../blocks/detail-deployment-logs.sample'
import type { DeploymentLogsStep } from '../blocks/detail-deployment-logs.vue'
import { sampleDomains } from '../blocks/detail-domains-card.sample'
import type { DomainsCardDomain } from '../blocks/detail-domains-card.vue'
import {
  sampleDeployments as environmentDeployments,
  sampleEnvironment
} from '../blocks/detail-environment.sample'
import type { EnvironmentDeploymentStatus } from '../blocks/detail-environment.vue'
import {
  application,
  applicationDeployments,
  applicationFacts,
  resourceVersions,
  sampleResource,
  webAppResource
} from '../blocks/detail-resource.sample'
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
import { sampleSolution, sampleSolutionInstalls } from '../blocks/view-marketplace.sample'
import type { SolutionInstall } from '../blocks/view-marketplace-parts-solution-page.vue'
import type { Deployment } from '../blocks/view-table.deployments'
import { sampleDeployments } from '../blocks/view-table.sample'
import { account, type Resource, resources } from './store'

const APPLICATION_STATUS: Record<string, Deployment['status']> = {
  Live: 'Ready',
  Failed: 'Failed',
  Building: 'Building'
}

const ENVIRONMENT_STATUS: Record<EnvironmentDeploymentStatus, Deployment['status']> = {
  success: 'Ready',
  running: 'Building',
  pending: 'Queued',
  error: 'Failed',
  canceled: 'Canceled'
}

const activeVersion = resourceVersions.find((row) => row.state === 'active')

const linkedDeployments: Deployment[] = [
  {
    id: webAppResource.deploymentId,
    version: webAppResource.deploymentId,
    current: true,
    status: 'Ready',
    duration: '58s',
    project: webAppResource.name,
    projectId: '1784552864',
    environment: webAppResource.environment,
    author: webAppResource.createdBy,
    deployedAt: new Date(webAppResource.createdAt)
  },
  {
    id: sampleResource.deploymentId,
    version: activeVersion?.name ?? '',
    current: true,
    status: 'Ready',
    duration: '1m 12s',
    project: sampleResource.name,
    projectId: '',
    environment: sampleResource.environment,
    author: activeVersion?.author ?? sampleResource.createdBy,
    deployedAt: new Date(activeVersion?.createdAt ?? sampleResource.createdAt)
  },
  ...applicationDeployments.map((row, index) => ({
    id: row.id,
    version: row.version,
    current: index === 0,
    status: APPLICATION_STATUS[row.status] ?? 'Queued',
    duration: row.status === 'Building' ? '' : '1m 4s',
    project: application.name,
    projectId: '',
    environment: row.environment,
    author: applicationFacts.flatMap((fact) => ('author' in fact ? [fact.author] : []))[0] ?? '',
    deployedAt: new Date(row.createdAt)
  })),
  ...environmentDeployments.map((row) => ({
    ...row,
    status: ENVIRONMENT_STATUS[row.status],
    project: sampleEnvironment.service.name,
    projectId: sampleEnvironment.service.id,
    environment: sampleEnvironment.name.charAt(0).toUpperCase() + sampleEnvironment.name.slice(1)
  }))
]

type Project = Pick<Resource, 'id' | 'name'>

const isOf = (row: Deployment, project: Project) =>
  row.projectId ? row.projectId === project.id : row.project === project.name

const knownDeployments: Deployment[] = [
  ...sampleDeployments.map((row) => ({ ...row })),
  ...linkedDeployments.filter((row) => !sampleDeployments.some((own) => own.id === row.id))
]

const FIRST_SERVING_ID = 1213290107

const servingDeployments: Deployment[] = resources.value
  .filter((resource) => resource.deployed && !knownDeployments.some((row) => isOf(row, resource)))
  .map((resource, index) => ({
    id: String(FIRST_SERVING_ID + index * 113),
    version: activeVersion?.name ?? '',
    current: true,
    status: 'Ready',
    duration: '1m 12s',
    project: resource.name,
    projectId: resource.id,
    environment: 'Production',
    author: resource.owner,
    deployedAt: resource.createdAt
  }))

const deployments = ref<Deployment[]>([...knownDeployments, ...servingDeployments])

export function listDeployments(): Deployment[] {
  return deployments.value
}

export function projectDeployments(project: Project): Deployment[] {
  return deployments.value.filter((row) => isOf(row, project))
}

const nextDeploymentId = () =>
  String(Math.max(...deployments.value.map((row) => Number(row.id) || 0)) + 1)

export function addDeployment(project: Project, version: string): Deployment {
  const added: Deployment = {
    id: nextDeploymentId(),
    version,
    current: true,
    status: 'Ready',
    duration: '58s',
    project: project.name,
    projectId: project.id,
    environment: 'Production',
    author: account.name,
    deployedAt: new Date()
  }
  deployments.value = [
    added,
    ...deployments.value.map((row) =>
      isOf(row, project) && row.environment === 'Production' ? { ...row, current: false } : row
    )
  ]
  return added
}

export function redeployDeployment(source: Deployment): Deployment {
  const queued: Deployment = {
    ...source,
    id: nextDeploymentId(),
    current: false,
    status: 'Queued',
    duration: '',
    deployedAt: new Date()
  }
  deployments.value = [queued, ...deployments.value]
  return queued
}

export function promoteDeployment(promoted: Deployment) {
  deployments.value = deployments.value.map((row) => {
    if (row.id === promoted.id) return { ...row, environment: 'Production', current: true }
    if (row.project === promoted.project && row.environment === 'Production') {
      return { ...row, current: false }
    }
    return row
  })
}

export function findDeployment(id: unknown): Deployment | undefined {
  return deployments.value.find((row) => row.id === String(id))
}

export function findProjectDeployment(id: unknown): Deployment | undefined {
  return deployments.value.find((row) => row.projectId === String(id))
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

let nextDomain = sampleDomains.length

export function addDomain(name: string): DomainsCardDomain {
  nextDomain += 1
  const added: DomainsCardDomain = {
    id: `domain-${nextDomain}`,
    domain: name,
    environment: '',
    policy: '',
    certificate: 'Managed',
    generated: false
  }
  domains.value = [...domains.value, added]
  return added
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

const solutions = [sampleSolution]

export function findSolution(id: unknown) {
  return solutions.find((solution) => solution.id === String(id))
}

export const solutionInstalls = ref<SolutionInstall[]>(
  sampleSolutionInstalls.map((item) => ({ ...item }))
)

export const solutionRunning = ref('')

export function runSolutionInstall(application: string, version: string, done: () => void) {
  if (solutionRunning.value) return false
  solutionRunning.value = application
  setTimeout(() => {
    solutionInstalls.value = [
      ...solutionInstalls.value.filter((item) => item.application !== application),
      { application, version }
    ]
    solutionRunning.value = ''
    done()
  }, 2000)
  return true
}
