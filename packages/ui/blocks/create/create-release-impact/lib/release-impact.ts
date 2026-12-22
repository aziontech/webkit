import type {
  ReleaseImpactResource,
  ReleaseImpactResourceType,
  ReleaseImpactVersion
} from '../types'
import type { ReleaseImpactCopy } from './release-impact-copy'

export interface ResourceTypeMeta {
  labelKey: keyof ReleaseImpactCopy
  icon: string
}

export interface VersionedResource {
  versionId: string
  versions: ReleaseImpactVersion[]
}

/** Whether the projects the release reaches are known. */
export type ReleaseImpactState = 'ready' | 'loading' | 'partial' | 'unavailable'

/** What the confirmation and the success alert say about a release. */
export interface ReleaseReach {
  state: ReleaseImpactState
  release: string
  projects: number
  environments: string
}

export const LATEST = 'latest'

export const resourceTypes: Record<ReleaseImpactResourceType, ResourceTypeMeta> = {
  service: { labelKey: 'typeService', icon: 'az az-server' },
  policy: { labelKey: 'typePolicy', icon: 'az az-shield' },
  storage: { labelKey: 'typeStorage', icon: 'az az-inbox' },
  errorPage: { labelKey: 'typeErrorPage', icon: 'az az-file' },
  module: { labelKey: 'typeModule', icon: 'az az-code' },
  integration: { labelKey: 'typeIntegration', icon: 'az az-link' }
}

export const cloneResource = (card: ReleaseImpactResource): ReleaseImpactResource => ({
  ...card,
  versions: card.versions.map((version) => ({ ...version })),
  groups: card.groups.map((group) => ({
    ...group,
    rows: group.rows.map((row) => ({
      ...row,
      versions: row.versions.map((version) => ({ ...version }))
    }))
  }))
})

const reachedProjects = (copy: ReleaseImpactCopy, reach: ReleaseReach) => {
  const count = copy.projectsCount(reach.projects)
  return reach.state === 'partial' ? copy.atLeast(count) : count
}

const isCounted = (reach: ReleaseReach) =>
  reach.projects > 0 && (reach.state === 'ready' || reach.state === 'partial')

export const confirmMessage = (copy: ReleaseImpactCopy, reach: ReleaseReach) => {
  if (isCounted(reach)) {
    return copy.confirmBody(reach.release, reachedProjects(copy, reach), reach.environments)
  }
  if (reach.state === 'loading') return copy.confirmBodyComputing(reach.release)
  if (reach.state === 'ready') return copy.confirmBodyNoProjects(reach.release)
  return copy.confirmBodyUnknown(reach.release)
}

export const successMessage = (copy: ReleaseImpactCopy, reach: ReleaseReach) =>
  isCounted(reach)
    ? copy.deploySucceeded(reach.release, reachedProjects(copy, reach))
    : copy.deploySucceededNoCount(reach.release)

export const setDependencyVersion = (
  cards: ReleaseImpactResource[],
  type: ReleaseImpactResourceType,
  name: string,
  versionId: string
) => {
  const rows = cards
    .flatMap((card) => card.groups)
    .filter((group) => group.type === type)
    .flatMap((group) => group.rows)
    .filter((row) => row.name === name)
  for (const row of rows) {
    if (versionId === LATEST || row.versions.some((version) => version.id === versionId)) {
      row.versionId = versionId
    }
  }
}

export const versionLabel = (card: VersionedResource, id: unknown, latest: string) => {
  if (id === LATEST) return latest
  return card.versions.find((version) => version.id === id)?.id ?? String(id)
}

export const resolvedVersion = (card: ReleaseImpactResource) =>
  card.versionId === LATEST
    ? (card.versions.find((version) => version.current)?.id ?? '')
    : card.versionId

export const dependencyCount = (card: ReleaseImpactResource) =>
  card.groups.reduce((total, group) => total + group.rows.length, 0)
