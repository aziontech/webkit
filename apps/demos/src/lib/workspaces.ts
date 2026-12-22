import { computed, ref } from 'vue'

import { sampleCurrentId, sampleResources } from '../blocks/account-hierarchy.sample'
import type { AccountHierarchyResource } from '../blocks/account-hierarchy.vue'
import { organizationColors } from './organization-marks'

const hierarchy = ref<AccountHierarchyResource[]>([...sampleResources])

export const currentWorkspaceId = ref(sampleCurrentId)

export const workspaceSwitchOpen = ref(false)

export const organizationCreateOpen = ref(false)

export const groupCreateOpen = ref(false)

export const groupCreateOrganizationId = ref('')

export const workspaceCreateOpen = ref(false)

export const workspaceCreateParentId = ref('')

let groupCreated: ((group: AccountHierarchyResource) => void) | null = null

export const openOrganizationCreate = () => {
  organizationCreateOpen.value = true
}

export const openGroupCreate = (
  organizationId = '',
  onCreated: ((group: AccountHierarchyResource) => void) | null = null
) => {
  groupCreateOrganizationId.value = organizationId
  groupCreated = onCreated
  groupCreateOpen.value = true
}

export const takeGroupCreated = () => {
  const callback = groupCreated
  groupCreated = null
  return callback
}

export const openWorkspaceCreate = (parentId = '') => {
  workspaceCreateParentId.value = parentId
  workspaceCreateOpen.value = true
}

const removedIds = ref<string[]>([])

export const pendingDeletionOpen = ref(false)

export const pendingDeletion = computed(() =>
  hierarchy.value.filter((entry) => removedIds.value.includes(entry.id))
)

const kept = computed(() => hierarchy.value.filter((entry) => !removedIds.value.includes(entry.id)))

export const coloredHierarchy = computed(() =>
  kept.value.map((entry) =>
    entry.type === 'organization' ? { ...entry, colors: organizationColors(entry.id) } : entry
  )
)

export const findAccount = (id: string | null | undefined) =>
  coloredHierarchy.value.find((entry) => entry.id === id)

export const organizationOf = (id: string | null | undefined) => {
  let entry = findAccount(id)
  while (entry?.parentId) entry = findAccount(entry.parentId)
  return entry?.type === 'organization' ? entry : undefined
}

export const currentWorkspace = computed(() => findAccount(currentWorkspaceId.value))

export const currentOrganization = computed(() => organizationOf(currentWorkspaceId.value))

export const childrenOf = (id: string | null) =>
  coloredHierarchy.value.filter((entry) => entry.parentId === id)

export const organizations = computed(() => childrenOf(null))

const accessedAt = (entry: AccountHierarchyResource) =>
  entry.lastAccessed ? new Date(entry.lastAccessed).getTime() : 0

const workspacesUnder = (id: string) => {
  const found: AccountHierarchyResource[] = []
  const walk = (parentId: string) => {
    for (const child of childrenOf(parentId)) {
      if (child.type === 'workspace') found.push(child)
      else walk(child.id)
    }
  }
  walk(id)
  return found
}

export const workspaceIn = (id: string) => {
  const target = findAccount(id)
  if (!target || target.type === 'workspace') return target
  return workspacesUnder(target.id).sort(
    (first, second) => accessedAt(second) - accessedAt(first)
  )[0]
}

export const switchWorkspace = (id: string) => {
  const workspace = workspaceIn(id)
  if (!workspace) return undefined
  currentWorkspaceId.value = workspace.id
  hierarchy.value = hierarchy.value.map((entry) =>
    entry.id === workspace.id ? { ...entry, lastAccessed: new Date().toISOString() } : entry
  )
  return workspace
}

const patchEntries = (
  ids: string[],
  change: (entry: AccountHierarchyResource) => Partial<AccountHierarchyResource>
) => {
  hierarchy.value = hierarchy.value.map((entry) =>
    ids.includes(entry.id) ? { ...entry, ...change(entry) } : entry
  )
}

export const renameAccount = (id: string, name: string) => patchEntries([id], () => ({ name }))

export const moveAccounts = (ids: string[], parentId: string) => {
  const parents = new Map(hierarchy.value.map((entry) => [entry.id, entry.parentId]))
  patchEntries(ids, () => ({ parentId }))
  return () => patchEntries(ids, (entry) => ({ parentId: parents.get(entry.id) ?? null }))
}

export const labelAccounts = (ids: string[], add: string[], remove: string[]) =>
  patchEntries(ids, (entry) => ({
    labels: [...new Set([...(entry.labels ?? []), ...add])]
      .filter((label) => !remove.includes(label))
      .sort()
  }))

export const restoreAccounts = (ids: string[]) => {
  const restored = new Set<string>()
  const restore = (id: string | null) => {
    const entry = hierarchy.value.find((item) => item.id === id)
    if (!entry || restored.has(entry.id)) return
    restored.add(entry.id)
    restore(entry.parentId)
  }
  ids.forEach(restore)
  removedIds.value = removedIds.value.filter((id) => !restored.has(id))
  if (!findAccount(currentWorkspaceId.value)) enterNextWorkspace()
}

const enterNextWorkspace = () => {
  const [next] = kept.value
    .filter((entry) => entry.type === 'workspace')
    .sort((first, second) => accessedAt(second) - accessedAt(first))
  currentWorkspaceId.value = next?.id ?? ''
}

export const removeAccounts = (ids: string[]) => {
  const current = currentWorkspaceId.value
  removedIds.value = [...new Set([...removedIds.value, ...ids])]
  if (ids.includes(current)) enterNextWorkspace()
  return () => {
    restoreAccounts(ids)
    if (ids.includes(current)) currentWorkspaceId.value = current
  }
}

let sequence = 0

const ID_BASE = { org: 1100, grp: 2300, ws: 30500 }

const nextId = (prefix: keyof typeof ID_BASE) => {
  sequence += 1
  return `${prefix}-${ID_BASE[prefix] + sequence}`
}

export const createOrganization = (values: { name: string }) => {
  const organization: AccountHierarchyResource = {
    id: nextId('org'),
    name: values.name,
    type: 'organization',
    parentId: null
  }
  hierarchy.value = [...hierarchy.value, organization]
  return organization
}

export const createGroup = (values: { name: string; organizationId: string }) => {
  const group: AccountHierarchyResource = {
    id: nextId('grp'),
    name: values.name,
    type: 'group',
    parentId: values.organizationId
  }
  hierarchy.value = [...hierarchy.value, group]
  return group
}

export const createWorkspace = (values: { name: string; groupId: string; labels: string[] }) => {
  const workspace: AccountHierarchyResource = {
    id: nextId('ws'),
    name: values.name,
    type: 'workspace',
    parentId: values.groupId,
    status: 'Active',
    labels: values.labels.length ? values.labels : undefined
  }
  hierarchy.value = [...hierarchy.value, workspace]
  return workspace
}
