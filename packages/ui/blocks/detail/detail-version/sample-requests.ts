import { onScopeDispose, reactive } from 'vue'

import type { VersionDetailItem, VersionDetailListState } from './detail-version-lists'
import { sampleVersionPage } from './sample'

const LIST_KEYS = {
  'device-groups': 'deviceGroups',
  'cache-settings': 'cacheSettings',
  'functions-instances': 'functionInstances'
} as const

export function useSampleVersion() {
  const { deviceGroups, cacheSettings, functionInstances } = sampleVersionPage.lists
  const lists = reactive({
    ...sampleVersionPage.lists,
    deviceGroups: { ...deviceGroups, deleting: false },
    cacheSettings: { ...cacheSettings, deleting: false },
    functionInstances: { ...functionInstances, deleting: false }
  })
  let timer: ReturnType<typeof setTimeout> | undefined

  const removeItem = (_event: MouseEvent, { list, record }: VersionDetailItem) => {
    const state: VersionDetailListState<{ id: string }> = lists[LIST_KEYS[list]]
    state.deleting = true
    clearTimeout(timer)
    timer = setTimeout(() => {
      state.records = (state.records ?? []).filter((item) => item.id !== record.id)
      state.deleting = false
    }, 700)
  }

  onScopeDispose(() => clearTimeout(timer))

  return { page: { ...sampleVersionPage, lists }, removeItem }
}
