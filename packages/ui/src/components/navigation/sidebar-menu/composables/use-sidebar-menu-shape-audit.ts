import { type MaybeRefOrGetter, onMounted, toValue, watch } from 'vue'

import type { SidebarMenuGroupNode } from '../injection-key'
import { describeSidebarMenuShapeProblem, sidebarMenuShapeProblems } from '../lib/menu-shape'

export function useSidebarMenuShapeAudit(groups: MaybeRefOrGetter<SidebarMenuGroupNode[]>): void {
  const dev = (import.meta as ImportMeta & { env?: { DEV?: boolean } }).env?.DEV === true
  if (!dev) return
  const warnedShapes = new Set<string>()
  const auditShape = () => {
    for (const problem of sidebarMenuShapeProblems(toValue(groups))) {
      const text = describeSidebarMenuShapeProblem(problem)
      if (warnedShapes.has(text)) continue
      warnedShapes.add(text)
      console.warn(
        `[azion-ui] <SidebarMenu>: ${text}. A sidebar has two levels at most, and a group ` +
          'separates the rows of one level only (rule azion-ui-navigation-levels).'
      )
    }
  }
  onMounted(auditShape)
  watch(() => toValue(groups), auditShape)
}
