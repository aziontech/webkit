import { computed, type ComputedRef, type MaybeRefOrGetter, toValue } from 'vue'

import type {
  AccountHierarchyResource,
  AccountHierarchyRoleBinding
} from '../account-hierarchy.vue'
import { ancestorsIn, descendantsIn } from '../hierarchy-model'
import type {
  HierarchyDetailsBinding,
  HierarchyDetailsTotals
} from '../parts/hierarchy-details.vue'

export interface UseHierarchyInspectorReturn {
  /** The ancestors of the focused resource, outermost first. */
  path: ComputedRef<AccountHierarchyResource[]>
  /** The role bindings that reach the focused resource. */
  bindings: ComputedRef<HierarchyDetailsBinding[]>
  /** What the focused organization or group holds. */
  totals: ComputedRef<HierarchyDetailsTotals>
}

export function useHierarchyInspector(
  items: MaybeRefOrGetter<AccountHierarchyResource[]>,
  focused: MaybeRefOrGetter<AccountHierarchyResource | null>,
  roleBindings: MaybeRefOrGetter<AccountHierarchyRoleBinding[]>
): UseHierarchyInspectorReturn {
  const path = computed(() => {
    const target = toValue(focused)
    return target ? ancestorsIn(toValue(items), target.id) : []
  })
  const bindings = computed<HierarchyDetailsBinding[]>(() => {
    const target = toValue(focused)
    if (!target) return []
    const reach = new Map([...path.value, target].map((item) => [item.id, item]))
    return toValue(roleBindings)
      .filter((binding) => !binding.sourceId || reach.has(binding.sourceId))
      .map((binding) => ({
        role: binding.role,
        members: binding.members,
        source:
          binding.sourceId && binding.sourceId !== target.id
            ? (reach.get(binding.sourceId) ?? null)
            : null
      }))
  })
  const totals = computed<HierarchyDetailsTotals>(() => {
    const target = toValue(focused)
    const inside = target
      ? descendantsIn(toValue(items), target.id).filter((item) => item.type === 'workspace')
      : []
    return {
      workspaces: inside.length,
      charges: inside.reduce((sum, item) => sum + (item.charges ?? 0), 0)
    }
  })
  return { path, bindings, totals }
}
