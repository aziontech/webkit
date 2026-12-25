import { computed, type ComputedRef, type MaybeRefOrGetter, type Ref, toValue, watch } from 'vue'

import {
  type AppNavGroup,
  navLeaves,
  navSections
} from '../../../../composables/use-app-navigation'
import type { SidebarMenuGroupNode } from '../../../navigation/sidebar-menu/injection-key'
import type { ConsoleLayoutActivity } from '../parts/console-layout-activity-bar.vue'

export interface UseConsoleLayoutActivityOptions {
  navigation: MaybeRefOrGetter<AppNavGroup[]>
  menuGroups: MaybeRefOrGetter<SidebarMenuGroupNode[]>
  currentId: MaybeRefOrGetter<string>
  activityBar: MaybeRefOrGetter<boolean>
  activityKey: Ref<string>
  navigationOpen: Ref<boolean>
}

export interface UseConsoleLayoutActivityReturn {
  activities: ComputedRef<ConsoleLayoutActivity[]>
  currentActivityId: ComputedRef<string>
  selectedActivity: ComputedRef<ConsoleLayoutActivity | undefined>
  onActivitySelect: (id: string, drawer: boolean) => void
}

export function useConsoleLayoutActivity(
  o: UseConsoleLayoutActivityOptions
): UseConsoleLayoutActivityReturn {
  const activities = computed<ConsoleLayoutActivity[]>(() => {
    const menuGroups = toValue(o.menuGroups)
    let offset = 0
    return toValue(o.navigation).map((group, index) => {
      const count = navSections([group]).length
      const groups = menuGroups.slice(offset, offset + count)
      offset += count
      return {
        id: group.id ?? `group-${index}`,
        label: group.label ?? '',
        icon: group.icon ?? 'az az-layout-grid',
        pinned: group.pinned ?? false,
        groups: groups.filter((section) => section.items.length)
      }
    })
  })

  const currentActivityId = computed(() => {
    const id = toValue(o.currentId)
    if (!id) return ''
    const index = toValue(o.navigation).findIndex(
      (group) =>
        group.id === id ||
        navSections([group]).some((section) =>
          navLeaves(section.items).some((item) => item.id === id)
        )
    )
    return index === -1 ? '' : (activities.value[index]?.id ?? '')
  })

  const selectedActivity = computed(
    () =>
      activities.value.find((activity) => activity.id === o.activityKey.value) ??
      activities.value.find((activity) => activity.id === currentActivityId.value) ??
      activities.value[0]
  )

  watch([() => toValue(o.currentId), currentActivityId], ([, id]) => {
    if (toValue(o.activityBar) && id) o.activityKey.value = id
  })

  const onActivitySelect = (id: string, drawer: boolean) => {
    if (!drawer && o.navigationOpen.value && id === selectedActivity.value?.id) {
      o.navigationOpen.value = false
      return
    }
    o.activityKey.value = id
    if (!drawer) o.navigationOpen.value = true
  }

  return { activities, currentActivityId, selectedActivity, onActivitySelect }
}
