import { nextTick, type Ref, watch } from 'vue'

import type { AppLayoutSplitPanelPosition } from '../app-layout.vue'
import { focusQuietly, focusRegion } from '../lib/focus-region'

export interface UseRegionFocusOptions {
  toolsOpen: Readonly<Ref<boolean>>
  splitOpen: Readonly<Ref<boolean>>
  position: Readonly<Ref<AppLayoutSplitPanelPosition>>
  toolsTitleId: string
  splitId: string
  contentId: string
}

const byId = (id: string) => document.getElementById(id)

const focused = () => {
  const active = document.activeElement as globalThis.HTMLElement | null
  return active === document.body ? null : active
}

export function useRegionFocus(options: UseRegionFocusOptions): void {
  const afterLeaving = async (regionId: string, move: () => void) => {
    if (!byId(regionId)?.closest('section')?.contains(focused())) return
    await nextTick()
    if (!focused()) move()
  }

  const returnFocus = (open: Readonly<Ref<boolean>>, regionId: string) => {
    let opener: globalThis.HTMLElement | null = null
    watch(open, (value) => {
      if (value) {
        opener = focused()
        return
      }
      void afterLeaving(regionId, () => {
        focusQuietly(opener)
        const content = byId(options.contentId)
        if (!focused() && content) focusRegion(content)
      })
    })
  }

  returnFocus(options.toolsOpen, options.toolsTitleId)
  returnFocus(options.splitOpen, options.splitId)
  watch(options.position, () =>
    afterLeaving(options.splitId, () =>
      focusQuietly(byId(options.splitId)?.querySelector('button'))
    )
  )
}
