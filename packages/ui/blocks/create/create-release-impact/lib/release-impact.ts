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
