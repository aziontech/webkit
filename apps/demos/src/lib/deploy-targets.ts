import { computed, type ComputedRef, ref } from 'vue'

import {
  sampleImpacted,
  sampleProjectGroups,
  sampleResources
} from '../blocks/create-deploy-drawer.sample'
import type {
  DeployDrawerDependency,
  DeployDrawerDomainGroup,
  DeployDrawerImpact,
  DeployDrawerProjectGroup,
  DeployDrawerResource,
  DeployDrawerVersion
} from '../blocks/create-deploy-drawer.vue'

const PAGE_SIZE = 10
const DAY_MS = 86_400_000

export interface DeployTargetsReturn {
  resources: ComputedRef<DeployDrawerResource[]>
  projectGroups: ComputedRef<DeployDrawerProjectGroup[]>
  impacted: ComputedRef<DeployDrawerImpact[]>
  loadVersions: (key: string) => void
  loadDomains: (projectId: string, environment: string) => void
}

function olderVersions(row: DeployDrawerDependency, pages: number): DeployDrawerVersion[] {
  const last = row.versions.at(-1)
  if (!last || !pages) return row.versions
  const size = Math.min(row.versions.length * pages, row.total - row.versions.length)
  const older = Array.from({ length: size }, (_, index) => {
    const source = row.versions[index % row.versions.length] ?? last
    const name = `${last.name.slice(0, 5)}${(index + 1).toString(36).toUpperCase().padStart(3, '0')}`
    return {
      ...source,
      id: name,
      name,
      active: false,
      createdAt: new Date(Date.parse(last.createdAt) - (index + 1) * DAY_MS).toISOString()
    }
  })
  return [...row.versions, ...older]
}

function moreDomains(group: DeployDrawerDomainGroup, pages: number): DeployDrawerDomainGroup {
  const [first] = group.domains
  if (!first || !pages) return group
  const shown = Math.min(group.total, group.domains.length + PAGE_SIZE * pages)
  const [slug = '', ...rest] = first.split('.')
  const older = Array.from(
    { length: shown - group.domains.length },
    (_, index) => `${slug}-alias-${group.domains.length + index}.${rest.join('.')}`
  )
  return {
    ...group,
    domains: [...group.domains, ...older],
    summary: shown < group.total ? `${shown} of ${group.total} domains` : `${group.total} domains`
  }
}

export function useDeployTargets(): DeployTargetsReturn {
  const pages = ref<Record<string, number>>({})
  const loadPage = (key: string) => {
    pages.value = { ...pages.value, [key]: (pages.value[key] ?? 0) + 1 }
  }

  const withVersions = <T extends DeployDrawerDependency>(row: T): T => ({
    ...row,
    versions: olderVersions(row, pages.value[row.key] ?? 0)
  })
  const domainsOf = (projectId: string, groups: DeployDrawerDomainGroup[]) =>
    groups.map((group) => moreDomains(group, pages.value[`${projectId}/${group.environment}`] ?? 0))

  const resources = computed<DeployDrawerResource[]>(() =>
    sampleResources.map((row) => ({
      ...withVersions(row),
      dependencies: row.dependencies.map(withVersions)
    }))
  )
  const projectGroups = computed<DeployDrawerProjectGroup[]>(() =>
    sampleProjectGroups.map((group) => ({
      ...group,
      projects: group.projects.map((project) => ({
        ...project,
        domains: domainsOf(project.id, project.domains ?? [])
      }))
    }))
  )
  const impacted = computed<DeployDrawerImpact[]>(() =>
    sampleImpacted.map((group) => ({
      ...group,
      projects: group.projects.map((project) => ({
        ...project,
        domains: domainsOf(project.id, project.domains)
      }))
    }))
  )

  return {
    resources,
    projectGroups,
    impacted,
    loadVersions: loadPage,
    loadDomains: (projectId, environment) => loadPage(`${projectId}/${environment}`)
  }
}
