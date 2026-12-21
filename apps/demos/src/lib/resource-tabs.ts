import type { StatusIndicatorSeverity } from '@aziontech/ui/status-indicator'
import { ref } from 'vue'

import {
  type ResourceVersionRow,
  resourceVersions as sampleVersions
} from '../blocks/detail-resource.sample'
import type { ApplicationDeploymentRow } from '../blocks/detail-resource-application-deployments-tab.vue'
import type { ResourceBuildSettings } from '../blocks/detail-resource-resource-build-tab.vue'
import { DEPLOYMENT_STATUS } from '../blocks/view-table.deployments'
import { addDeployment, findProjectDeployment, projectDeployments } from './products'
import { account, findResource, type Resource } from './store'

export interface ResourceBuild {
  connected: boolean
  settings?: ResourceBuildSettings
}

const versions = ref<Record<string, ResourceVersionRow[]>>({})

const builds = ref<Record<string, ResourceBuild>>({})

export const deploymentSeverity: Record<string, StatusIndicatorSeverity> = Object.fromEntries(
  Object.entries(DEPLOYMENT_STATUS).map(([status, look]) => [status, look.severity])
)

export function findProjectRecord(id: unknown): Resource | undefined {
  const stored = findResource(id)
  if (stored) return stored
  const deployment = findProjectDeployment(id)
  if (!deployment) return undefined
  const domain = `${deployment.project}.example.com`
  return {
    id: deployment.projectId,
    name: deployment.project,
    domain,
    domains: [domain],
    status: 'Live',
    owner: deployment.author,
    modifiedAt: deployment.deployedAt,
    createdAt: deployment.deployedAt,
    dnssec: false,
    deployed: true,
    workload: true
  }
}

export function servingDeployment(resource: Resource) {
  const own = projectDeployments(resource)
  return own.find((row) => row.current) ?? own[0]
}

export function deploymentRows(resource: Resource): ApplicationDeploymentRow[] {
  return projectDeployments(resource).map((row) => ({
    id: row.id,
    version: row.version,
    environment: row.environment,
    status: row.status,
    createdAt: row.deployedAt.toISOString()
  }))
}

export function versionsOf(resource: Resource): ResourceVersionRow[] {
  const stored = versions.value[resource.id]
  if (stored) return stored
  if (!resource.deployed) return []
  const serving = servingDeployment(resource)?.version
  return sampleVersions.map((row) =>
    row.state === 'active' && serving ? { ...row, id: serving, name: serving } : row
  )
}

const versionName = () => `A${(Date.now() % 36 ** 7).toString(36).toUpperCase().padStart(7, '0')}`

export function addVersion(resource: Resource): ResourceVersionRow {
  const rows = versionsOf(resource)
  const name = versionName()
  const created: ResourceVersionRow = {
    id: name,
    name,
    state: 'ready',
    description: rows.length ? 'Copy of the version in Production' : 'First version',
    author: account.name,
    createdAt: new Date().toISOString()
  }
  versions.value = { ...versions.value, [resource.id]: [created, ...rows] }
  return created
}

export function deployVersion(resource: Resource, version: ResourceVersionRow) {
  const rows = versionsOf(resource).map((row) => {
    if (row.id === version.id) return { ...row, state: 'active' }
    return row.state === 'active' ? { ...row, state: 'ready' } : row
  })
  versions.value = { ...versions.value, [resource.id]: rows }
  addDeployment(resource, version.name)
}

export function deployLatest(resource: Resource) {
  deployVersion(resource, versionsOf(resource)[0] ?? addVersion(resource))
}

export const buildOf = (resource: Resource): ResourceBuild =>
  builds.value[resource.id] ?? { connected: false }

export function updateBuild(resource: Resource, patch: Partial<ResourceBuild>) {
  builds.value = { ...builds.value, [resource.id]: { ...buildOf(resource), ...patch } }
}

const checklists = ref<Record<string, Record<string, string>>>({})

export const checklistNotes = (id: string): Record<string, string> => checklists.value[id] ?? {}

export function completeChecklistStep(id: string, step: string, note: string) {
  checklists.value = { ...checklists.value, [id]: { ...checklistNotes(id), [step]: note } }
}
