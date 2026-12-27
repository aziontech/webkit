import { toast } from '@aziontech/ui/toast'
import { reactive } from 'vue'

import { HIERARCHY_COPY as copy } from './account-hierarchy.hierarchy-copy'
import { sampleCurrentId, sampleResources, sampleRoleBindings } from './account-hierarchy.sample'
import type { AccountHierarchyResource } from './account-hierarchy.vue'

export function useSampleHierarchy() {
  const page = reactive({
    resources: sampleResources,
    currentId: sampleCurrentId,
    roleBindings: sampleRoleBindings
  })
  const idsOf = (items: AccountHierarchyResource[]) => new Set(items.map((item) => item.id))

  const undoTo = (before: AccountHierarchyResource[]) => [
    {
      label: copy.undo,
      onClick: () => {
        page.resources = before
      }
    }
  ]

  const move = (
    _event: Event,
    payload: { resources: AccountHierarchyResource[]; destination: AccountHierarchyResource }
  ) => {
    const before = page.resources
    const ids = idsOf(payload.resources)
    page.resources = before.map((item) =>
      ids.has(item.id) ? { ...item, parentId: payload.destination.id } : item
    )
    toast.success(copy.moved(ids.size, payload.destination.name), {
      description: copy.movedDescription,
      actions: undoTo(before)
    })
  }

  const labels = (
    _event: Event,
    payload: { resources: AccountHierarchyResource[]; add: string[]; remove: string[] }
  ) => {
    const ids = idsOf(payload.resources)
    page.resources = page.resources.map((item) => {
      if (!ids.has(item.id)) return item
      const kept = (item.labels ?? []).filter((label) => !payload.remove.includes(label))
      return { ...item, labels: [...new Set([...kept, ...payload.add])].sort() }
    })
    toast.success(copy.labelsUpdated(ids.size))
  }

  const remove = (_event: Event, resources: AccountHierarchyResource[]) => {
    const before = page.resources
    const ids = idsOf(resources)
    page.resources = before.filter((item) => !ids.has(item.id))
    toast.success(copy.deleted(ids.size), {
      description: copy.deletedDescription,
      actions: undoTo(before)
    })
  }

  return { page, on: { move, labels, delete: remove } }
}
