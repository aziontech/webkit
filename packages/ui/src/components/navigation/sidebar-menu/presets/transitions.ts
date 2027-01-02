import { curve, duration } from '@aziontech/theme/animations'

export type SidebarMenuMotionTarget = 'collapse' | 'level'

export type SidebarMenuMotionPhase = 'enter' | 'leave'

export type SidebarMenuMotionToken = {
  duration: string
  curve: string
}

const menuMotion: Record<
  SidebarMenuMotionTarget,
  Record<SidebarMenuMotionPhase, SidebarMenuMotionToken>
> = {
  collapse: {
    enter: { duration: duration['moderate-01'], curve: curve['productive-entrance'] },
    leave: { duration: duration['fast-02'], curve: curve['productive-exit'] }
  },
  level: {
    enter: { duration: duration['moderate-01'], curve: curve['productive-entrance'] },
    leave: { duration: duration['fast-02'], curve: curve['productive-exit'] }
  }
}

const toMs = (value: string): number => Number.parseInt(value, 10)

const MENU_COLLAPSE_SETTLE_MS = Math.max(
  toMs(menuMotion.collapse.enter.duration),
  toMs(menuMotion.collapse.leave.duration)
)

export const MENU_LEVEL_ENTER_MS = toMs(menuMotion.level.enter.duration)

export const MENU_LEVEL_EXIT_MS = Math.max(
  MENU_LEVEL_ENTER_MS,
  toMs(menuMotion.level.leave.duration)
)

const prefersReducedMotion = (): boolean =>
  typeof globalThis.matchMedia === 'function' &&
  globalThis.matchMedia('(prefers-reduced-motion: reduce)').matches

const getMenuCollapseTransitionStyle = (phase: SidebarMenuMotionPhase): { transition: string } => {
  const { duration: d, curve: c } = menuMotion.collapse[phase]
  return { transition: `height ${d} ${c}, opacity ${d} ${c}` }
}

export const getMenuLevelTransitionStyle = (
  phase: SidebarMenuMotionPhase
): { transition: string } => {
  const { duration: d, curve: c } = menuMotion.level[phase]
  return { transition: `translate ${d} ${c}, opacity ${d} ${c}` }
}

const runHeightTransition = (
  node: globalThis.HTMLElement,
  from: number,
  to: number,
  phase: SidebarMenuMotionPhase,
  done: () => void
) => {
  const [fromOpacity, toOpacity] = phase === 'enter' ? ['0', '1'] : ['1', '0']
  node.style.height = `${from}px`
  node.style.opacity = fromOpacity
  node.style.overflow = 'hidden'
  node.style.transition = getMenuCollapseTransitionStyle(phase).transition
  void node.offsetHeight
  node.style.height = `${to}px`
  node.style.opacity = toOpacity

  const finish = () => {
    globalThis.clearTimeout(fallback)
    node.removeEventListener('transitionend', onEnd)
    node.style.height = ''
    node.style.opacity = ''
    node.style.overflow = ''
    node.style.transition = ''
    done()
  }

  const onEnd = (event: globalThis.TransitionEvent) => {
    if (event.target === node && event.propertyName === 'height') finish()
  }

  node.addEventListener('transitionend', onEnd)
  const fallback = globalThis.setTimeout(finish, MENU_COLLAPSE_SETTLE_MS + 50)
}

export const collapseHeightOnEnter = (el: globalThis.Element, done: () => void): void => {
  const node = el as globalThis.HTMLElement

  if (prefersReducedMotion()) {
    done()
    return
  }

  runHeightTransition(node, 0, node.scrollHeight, 'enter', done)
}

export const collapseHeightOnLeave = (el: globalThis.Element, done: () => void): void => {
  const node = el as globalThis.HTMLElement

  if (prefersReducedMotion()) {
    done()
    return
  }

  runHeightTransition(node, node.scrollHeight, 0, 'leave', done)
}
