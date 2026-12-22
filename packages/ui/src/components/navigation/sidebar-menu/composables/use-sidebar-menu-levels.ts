import {
  computed,
  type ComputedRef,
  nextTick,
  onScopeDispose,
  type Ref,
  ref,
  shallowRef
} from 'vue'

import type { SidebarMenuLevel, SidebarMenuMotion } from '../injection-key'
import { MENU_LEVEL_EXIT_MS } from '../presets/transitions'

export interface UseSidebarMenuLevelsReturn {
  levels: ComputedRef<SidebarMenuLevel[]>
  motion: ComputedRef<SidebarMenuMotion>
  isCurrentLevel: (id: string) => boolean
  isLevelMounted: (id: string) => boolean
  registerLevel: (id: string, label: string, trigger: globalThis.HTMLElement | null) => void
  push: (level: SidebarMenuLevel, trigger: globalThis.HTMLElement | null) => void
  pop: () => void
  popTo: (depth: number) => void
  swap: (level: SidebarMenuLevel) => void
  setBackElement: (el: globalThis.HTMLElement | null) => void
  playEnter: () => void
}

function useLevelMotion(leaving: Ref<string[]>): {
  motion: Ref<SidebarMenuMotion>
  start: (next: SidebarMenuMotion) => void
} {
  const motion = ref<SidebarMenuMotion>('none')
  let motionTimer: ReturnType<typeof globalThis.setTimeout> | undefined
  const start = (next: SidebarMenuMotion) => {
    motion.value = next
    if (motionTimer !== undefined) globalThis.clearTimeout(motionTimer)
    motionTimer = globalThis.setTimeout(() => {
      motion.value = 'none'
      leaving.value = []
      motionTimer = undefined
    }, MENU_LEVEL_EXIT_MS)
  }
  onScopeDispose(() => {
    if (motionTimer !== undefined) globalThis.clearTimeout(motionTimer)
  })
  return { motion, start }
}

export function useSidebarMenuLevels(
  path: Ref<string[]>,
  labelOf: (id: string) => string = () => ''
): UseSidebarMenuLevelsReturn {
  const labels = ref<Record<string, string>>({})
  const triggers = new Map<string, globalThis.HTMLElement | null>()
  const backEl = shallowRef<globalThis.HTMLElement | null>(null)
  const leaving = ref<string[]>([])
  const { motion, start } = useLevelMotion(leaving)

  const push = (level: SidebarMenuLevel, trigger: globalThis.HTMLElement | null) => {
    if (path.value.includes(level.id)) return
    labels.value = { ...labels.value, [level.id]: level.label }
    triggers.set(level.id, trigger)
    path.value = [...path.value, level.id]
    start('push')
    nextTick(() => backEl.value?.focus())
  }

  const popTo = (depth: number) => {
    const keep = Math.max(0, depth)
    if (keep >= path.value.length) return
    const removed = path.value.slice(keep)
    const trigger = triggers.get(removed[0]) ?? null
    for (const id of removed) triggers.delete(id)
    path.value = path.value.slice(0, keep)
    leaving.value = [...leaving.value, ...removed]
    start('pop')
    nextTick(() => trigger?.focus())
  }

  const pop = () => popTo(path.value.length - 1)

  const swap = (level: SidebarMenuLevel) => {
    const current = path.value[path.value.length - 1]
    if (current === undefined || path.value.includes(level.id)) return
    labels.value = { ...labels.value, [level.id]: level.label }
    path.value = [...path.value.slice(0, -1), level.id]
    leaving.value = [...leaving.value, current]
    start('push')
    nextTick(() => backEl.value?.focus())
  }

  return {
    levels: computed(() =>
      path.value.map((id) => ({ id, label: labels.value[id] ?? labelOf(id) }))
    ),
    motion: computed(() => motion.value),
    isCurrentLevel: (id) => path.value.length > 0 && path.value[path.value.length - 1] === id,
    isLevelMounted: (id) => path.value.includes(id) || leaving.value.includes(id),
    registerLevel: (id, label, trigger) => {
      triggers.set(id, trigger)
      if (label && labels.value[id] !== label) labels.value = { ...labels.value, [id]: label }
    },
    push,
    pop,
    popTo,
    swap,
    setBackElement: (el) => {
      backEl.value = el
    },
    playEnter: () => start(path.value.length > 0 ? 'push' : 'pop')
  }
}
