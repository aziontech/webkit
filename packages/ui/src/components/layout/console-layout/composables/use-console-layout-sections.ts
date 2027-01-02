import { computed, type MaybeRefOrGetter, type Ref, ref, toValue } from 'vue'

import type {
  SidebarMenuGroupNode,
  SidebarMenuNode
} from '../../../navigation/sidebar-menu/injection-key'
import type { ConsoleLayoutActivity } from '../parts/console-layout-activity-bar.vue'

const PREFIX = 'section:'

export interface UseConsoleLayoutSectionsOptions {
  activities: MaybeRefOrGetter<ConsoleLayoutActivity[]>
  currentId: MaybeRefOrGetter<string>
  selectedActivity: MaybeRefOrGetter<ConsoleLayoutActivity | undefined>
  menuGroups: MaybeRefOrGetter<SidebarMenuGroupNode[]>
  activityBar: MaybeRefOrGetter<boolean>
  menuPath: Ref<string[]>
}

export interface UseConsoleLayoutSectionsReturn {
  groupsOf: (drawer: boolean) => SidebarMenuGroupNode[]
  pathOf: (drawer: boolean) => string[]
  setPath: (drawer: boolean, path: string[]) => void
  panelOf: (drawer: boolean) => string
  openAtCurrent: (open: () => void) => void
}

export function useConsoleLayoutSections(
  o: UseConsoleLayoutSectionsOptions
): UseConsoleLayoutSectionsReturn {
  const path = ref<string[]>([])

  const inLevels = (drawer: boolean) => drawer && toValue(o.activityBar)

  const toNode = (activity: ConsoleLayoutActivity): SidebarMenuNode => {
    const [first, ...rest] = activity.groups
    const named = first?.label === activity.label
    return {
      id: `${PREFIX}${activity.id}`,
      label: activity.label,
      icon: activity.icon,
      type: 'drill',
      active: activity.id === toValue(o.currentId),
      groups: first ? [named ? { ...first, label: undefined } : first, ...rest] : [{ items: [] }]
    }
  }

  const levels = computed(() => {
    const all = toValue(o.activities)
    return [all.filter((activity) => !activity.pinned), all.filter((activity) => activity.pinned)]
      .filter((block) => block.length)
      .map((block) => ({ items: block.map(toNode) }))
  })

  const panelId = computed(() => {
    const id = path.value.at(-1)?.slice(PREFIX.length) ?? ''
    const activity = toValue(o.activities).find((entry) => entry.id === id)
    return activity && !activity.groups.length ? activity.id : ''
  })

  return {
    groupsOf: (drawer) => {
      if (!toValue(o.activityBar)) return toValue(o.menuGroups)
      return drawer ? levels.value : (toValue(o.selectedActivity)?.groups ?? [])
    },
    pathOf: (drawer) => (inLevels(drawer) ? path.value : o.menuPath.value),
    setPath: (drawer, next) => {
      if (inLevels(drawer)) path.value = next
      else o.menuPath.value = next
    },
    panelOf: (drawer) => (inLevels(drawer) ? panelId.value : ''),
    openAtCurrent: (open) => {
      const id = toValue(o.currentId)
      path.value = id ? [`${PREFIX}${id}`, ...o.menuPath.value] : []
      open()
    }
  }
}
