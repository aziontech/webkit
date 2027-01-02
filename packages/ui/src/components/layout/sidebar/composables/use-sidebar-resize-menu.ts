import { computed, type ComputedRef, type Ref } from 'vue'

import {
  type HandleMenuAction,
  type HandleMenuItem,
  useHandleMenu,
  type UseHandleMenuReturn
} from '../../../../composables/use-handle-menu'
import type { UseSidebarRailReturn } from './use-sidebar-rail'

const STEP = 48

export interface UseSidebarResizeMenuOptions extends Pick<
  UseSidebarRailReturn,
  'valueNow' | 'valueMax' | 'railMin' | 'startResize' | 'nudge'
> {
  collapsed: Ref<boolean>
  expandFromRail: () => void
}

export interface UseSidebarResizeMenuReturn {
  menu: UseHandleMenuReturn
  items: ComputedRef<HandleMenuItem[]>
  onPointerdown: (event: PointerEvent) => void
  onClick: (event: MouseEvent | KeyboardEvent) => void
  step: (action: HandleMenuAction) => void
}

export function useSidebarResizeMenu(o: UseSidebarResizeMenuOptions): UseSidebarResizeMenuReturn {
  const menu = useHandleMenu()
  return {
    menu,
    items: computed(() => [
      { value: 'wider', disabled: o.valueNow.value >= o.valueMax.value },
      { value: 'narrower', disabled: o.valueNow.value <= o.railMin.value },
      { value: 'collapse', closes: true }
    ]),
    onPointerdown: (event) => {
      menu.onPointerdown(event)
      o.startResize(event)
    },
    onClick: (event) => {
      if (o.collapsed.value) o.expandFromRail()
      else menu.onClick(event)
    },
    step: (action) => {
      if (action === 'collapse') o.collapsed.value = true
      else if (action === 'wider') o.nudge(STEP)
      else o.nudge(-Math.min(STEP, o.valueNow.value - o.railMin.value))
    }
  }
}
