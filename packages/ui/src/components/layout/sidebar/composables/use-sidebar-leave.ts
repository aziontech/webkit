import { type MaybeRefOrGetter, onScopeDispose, readonly, type Ref, ref, toValue, watch } from 'vue'

import { prefersReducedMotion } from './use-sidebar-rail'

export interface UseSidebarLeaveOptions {
  collapsed: MaybeRefOrGetter<boolean>
  resizing: MaybeRefOrGetter<boolean>
  enabled: MaybeRefOrGetter<boolean>
  settled: MaybeRefOrGetter<boolean>
}

export interface UseSidebarLeaveReturn {
  leaving: Readonly<Ref<boolean>>
  onPanelTransitionend: (event: TransitionEvent) => void
}

export function useSidebarLeave(options: UseSidebarLeaveOptions): UseSidebarLeaveReturn {
  const leaving = ref(false)
  let timer: ReturnType<typeof setTimeout> | undefined

  const finish = (): void => {
    globalThis.clearTimeout(timer)
    leaving.value = false
  }

  watch(
    () => toValue(options.collapsed),
    (collapsed) => {
      finish()
      if (!collapsed || toValue(options.resizing) || !toValue(options.enabled)) return
      if (!toValue(options.settled) || prefersReducedMotion()) return
      leaving.value = true
      timer = globalThis.setTimeout(finish, 400)
    }
  )

  const onPanelTransitionend = (event: TransitionEvent): void => {
    if (event.target === event.currentTarget && event.propertyName === 'translate') finish()
  }

  onScopeDispose(finish)

  return { leaving: readonly(leaving), onPanelTransitionend }
}
