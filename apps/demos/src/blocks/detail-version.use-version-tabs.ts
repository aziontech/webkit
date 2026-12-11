import { type EnterFrom, useEnterFrom } from '@aziontech/ui/use-enter-from'
import { computed, type ComputedRef, type MaybeRefOrGetter, type Ref, toValue } from 'vue'

import { VERSION_TABS } from './detail-version.detail-version-states'
import type { VersionDetailTab, VersionDetailTabItem } from './detail-version.vue'

export interface UseVersionTabsReturn {
  /** The workspace tabs: the page's own, or the default set. */
  tabs: ComputedRef<VersionDetailTabItem[]>
  /** The label of the active tab. */
  label: ComputedRef<string>
  /** The edge the content of the active tab enters from. */
  enterFrom: Readonly<Ref<EnterFrom | null>>
}

export function useVersionTabs(
  custom: MaybeRefOrGetter<VersionDetailTabItem[] | undefined>,
  active: MaybeRefOrGetter<VersionDetailTab>
): UseVersionTabsReturn {
  const tabs = computed(() => toValue(custom) ?? VERSION_TABS)
  const label = computed(() => tabs.value.find((tab) => tab.value === toValue(active))?.label ?? '')
  const { enterFrom } = useEnterFrom(() => tabs.value.map((tab) => tab.value), active)
  return { tabs, label, enterFrom }
}
