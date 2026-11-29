import { type MaybeRefOrGetter, onScopeDispose, readonly, type Ref, ref, toValue, watch } from 'vue'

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

const LEAVE_FALLBACK_MS = 400

const prefersReducedMotion = (): boolean =>
  typeof globalThis.matchMedia === 'function' &&
  globalThis.matchMedia('(prefers-reduced-motion: reduce)').matches

export function useSidebarLeave(options: UseSidebarLeaveOptions): UseSidebarLeaveReturn {
  const leaving = ref(false)
  let timer: ReturnType<typeof setTimeout> | undefined

  const finish = (): void => {
    if (timer !== undefined) globalThis.clearTimeout(timer)
    timer = undefined
    leaving.value = false
  }

  watch(
    () => [toValue(options.collapsed), toValue(options.resizing)] as const,
    ([collapsed, resizing], [wasCollapsed, wasResizing]) => {
      if (!collapsed || resizing) {
        finish()
        return
      }
      if (wasCollapsed || wasResizing) return
      if (!toValue(options.enabled) || !toValue(options.settled) || prefersReducedMotion()) return
      leaving.value = true
      if (timer !== undefined) globalThis.clearTimeout(timer)
      timer = globalThis.setTimeout(finish, LEAVE_FALLBACK_MS)
    }
  )

  const onPanelTransitionend = (event: TransitionEvent): void => {
    if (leaving.value && event.target === event.currentTarget && event.propertyName === 'translate')
      finish()
  }

  onScopeDispose(finish)

  return { leaving: readonly(leaving), onPanelTransitionend }
}
