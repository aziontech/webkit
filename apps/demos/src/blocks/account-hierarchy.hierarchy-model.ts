import type { TagSeverity, TagVariant } from '@aziontech/ui/tag'

import type { HierarchyCopy } from './account-hierarchy.hierarchy-copy'
import type {
  AccountHierarchyResource,
  AccountHierarchyResourceStatus,
  AccountHierarchyResourceType
} from './account-hierarchy.vue'

/** How a resource level reads: its glyph and tag colour. */
export interface ResourceTypeMeta {
  /** The level glyph class. */
  icon: string
  /** The tag severity. */
  severity?: TagSeverity
  /** The tag variant. */
  variant?: TagVariant
}

/** A resource with the resources under it. */
export interface ResourceNode extends AccountHierarchyResource {
  /** The resources whose parent it is. */
  children?: ResourceNode[]
}

export const types: Record<AccountHierarchyResourceType, ResourceTypeMeta> = {
  organization: { icon: 'az az-building', severity: 'neutral' },
  group: { icon: 'az az-users', severity: 'neutral' },
  workspace: { icon: 'az az-folder', severity: 'neutral' }
}

const typeKeys = {
  organization: 'typeOrganization',
  group: 'typeGroup',
  workspace: 'typeWorkspace'
} as const satisfies Record<AccountHierarchyResourceType, keyof HierarchyCopy>

export const typeLabel = (copy: HierarchyCopy, type: AccountHierarchyResourceType): string =>
  copy[typeKeys[type]]

const nounKeys = {
  organization: 'nounOrganization',
  group: 'nounGroup',
  workspace: 'nounWorkspace'
} as const satisfies Record<AccountHierarchyResourceType, keyof HierarchyCopy>

export const typeNoun = (copy: HierarchyCopy, type: AccountHierarchyResourceType): string =>
  copy[nounKeys[type]]

const statusKeys = {
  Active: 'statusActive',
  Suspended: 'statusSuspended',
  Pending: 'statusPending'
} as const satisfies Record<AccountHierarchyResourceStatus, keyof HierarchyCopy>

export const statusLabel = (copy: HierarchyCopy, status?: AccountHierarchyResourceStatus): string =>
  status ? copy[statusKeys[status]] : ''

const statusSeverities: Record<AccountHierarchyResourceStatus, TagSeverity> = {
  Active: 'success',
  Suspended: 'danger',
  Pending: 'warning'
}

export const statusSeverity = (status?: AccountHierarchyResourceStatus): TagSeverity =>
  status ? statusSeverities[status] : 'neutral'

export const initials = (name: string): string =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((word) => word.charAt(0).toUpperCase())
    .join('')

export const buildTree = (items: AccountHierarchyResource[]): ResourceNode[] => {
  const byParent = new Map<string | null, AccountHierarchyResource[]>()
  for (const item of items) {
    const list = byParent.get(item.parentId) ?? []
    list.push(item)
    byParent.set(item.parentId, list)
  }
  const build = (parentId: string | null): ResourceNode[] =>
    (byParent.get(parentId) ?? []).map((item) => {
      const children = build(item.id)
      return children.length ? { ...item, children } : { ...item }
    })
  return build(null)
}

export const pruneTree = (
  nodes: ResourceNode[],
  matches: (item: AccountHierarchyResource) => boolean
): ResourceNode[] =>
  nodes.flatMap((node) => {
    if (matches(node)) return [node]
    const children = pruneTree(node.children ?? [], matches)
    return children.length ? [{ ...node, children }] : []
  })

export const descendantsIn = (
  items: AccountHierarchyResource[],
  id: string
): AccountHierarchyResource[] => {
  const out: AccountHierarchyResource[] = []
  const walk = (parentId: string) => {
    for (const item of items)
      if (item.parentId === parentId) {
        out.push(item)
        walk(item.id)
      }
  }
  walk(id)
  return out
}

export const ancestorsIn = (
  items: AccountHierarchyResource[],
  id: string
): AccountHierarchyResource[] => {
  const byId = new Map(items.map((item) => [item.id, item]))
  const out: AccountHierarchyResource[] = []
  let parentId = byId.get(id)?.parentId ?? null
  while (parentId) {
    const parent = byId.get(parentId)
    if (!parent || out.includes(parent)) break
    out.unshift(parent)
    parentId = parent.parentId
  }
  return out
}

export const firstBranchOf = (items: AccountHierarchyResource[]): string[] => {
  const root = items.find((item) => item.parentId === null)
  const group = items.find((item) => item.type === 'group' && item.parentId === root?.id)
  return [root?.id, group?.id].filter((id) => id !== undefined)
}
