import { computed, type ComputedRef, type MaybeRefOrGetter, type Ref, ref, toValue } from 'vue'

import type {
  SidebarMenuGroupNode,
  SidebarMenuNode
} from '../../../navigation/sidebar-menu/injection-key'
import type { ConsoleLayoutActivity } from '../parts/console-layout-activity-bar.vue'

const PREFIX = 'section:'

export interface UseConsoleLayoutSectionsReturn {
  groups: ComputedRef<SidebarMenuGroupNode[]>
  path: Ref<string[]>
  panelId: ComputedRef<string>
  openAtCurrent: (inner: string[]) => void
}

export function useConsoleLayoutSections(
  activities: MaybeRefOrGetter<ConsoleLayoutActivity[]>,
  currentId: MaybeRefOrGetter<string>
): UseConsoleLayoutSectionsReturn {
  const path = ref<string[]>([])

  const toNode = (activity: ConsoleLayoutActivity): SidebarMenuNode => {
    const [first, ...rest] = activity.groups
    const named = first?.label === activity.label
    return {
      id: `${PREFIX}${activity.id}`,
      label: activity.label,
      icon: activity.icon,
      type: 'drill',
      active: activity.id === toValue(currentId),
      groups: first ? [named ? { ...first, label: undefined } : first, ...rest] : [{ items: [] }]
    }
  }

  const groups = computed(() => {
    const all = toValue(activities)
    return [all.filter((activity) => !activity.pinned), all.filter((activity) => activity.pinned)]
      .filter((block) => block.length)
      .map((block) => ({ items: block.map(toNode) }))
  })

  const panelId = computed(() => {
    const id = path.value.at(-1)?.slice(PREFIX.length) ?? ''
    const activity = toValue(activities).find((entry) => entry.id === id)
    return activity && !activity.groups.length ? activity.id : ''
  })

  return {
    groups,
    path,
    panelId,
    openAtCurrent: (inner) => {
      const id = toValue(currentId)
      path.value = id ? [`${PREFIX}${id}`, ...inner] : []
    }
  }
}
