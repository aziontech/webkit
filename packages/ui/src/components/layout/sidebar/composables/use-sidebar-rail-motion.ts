import { duration } from '@aziontech/theme/animations'
import {
  computed,
  type ComputedRef,
  nextTick,
  onScopeDispose,
  readonly,
  type Ref,
  ref,
  watch
} from 'vue'

import { prefersReducedMotion, type UseSidebarRailReturn } from './use-sidebar-rail'

const RAIL_SETTLE_MS = Number.parseFloat(duration['moderate-02']) + 48

type Timer = ReturnType<typeof setTimeout> | undefined

type RailStyle = Record<string, string | undefined>

export interface UseSidebarRailMotionOptions extends Pick<
  UseSidebarRailReturn,
  | 'railEl'
  | 'resizing'
  | 'dragging'
  | 'peekWidth'
  | 'railMin'
  | 'collapsedWidth'
  | 'railStyle'
  | 'innerStyle'
  | 'tapToExpand'
> {
  iconMode: Readonly<Ref<boolean>>
  trackMode: Readonly<Ref<boolean>>
  collapsed: Readonly<Ref<boolean>>
  settled: Readonly<Ref<boolean>>
}

export interface UseSidebarRailMotionReturn {
  rail: ComputedRef<boolean>
  collapsing: ComputedRef<boolean>
  entering: Readonly<Ref<boolean>>
  trackStyle: ComputedRef<RailStyle>
  panelStyle: ComputedRef<RailStyle>
  expandFromRail: () => void
  onRootTransitionend: (event: globalThis.TransitionEvent) => void
}

function useRailEnter(railEl: Readonly<Ref<globalThis.HTMLElement | null>>) {
  const entering = ref(false)
  let timer: Timer

  const settleEnter = () => {
    globalThis.clearTimeout(timer)
    entering.value = false
  }

  const playEnter = async () => {
    settleEnter()
    await nextTick()
    void railEl.value?.offsetWidth
    entering.value = true
    timer = globalThis.setTimeout(settleEnter, RAIL_SETTLE_MS)
  }

  onScopeDispose(() => globalThis.clearTimeout(timer))

  return { entering, playEnter, settleEnter }
}

function useRailPeek(options: UseSidebarRailMotionOptions) {
  const { iconMode, trackMode, collapsed, dragging, peekWidth, railMin, collapsedWidth } = options

  const peeking = computed(() => trackMode.value && dragging.value && collapsed.value)

  const pulling = computed(
    () => trackMode.value && !iconMode.value && dragging.value && peekWidth.value < railMin.value
  )

  const peekTrack = computed(() => Math.max(peekWidth.value - 1, collapsedWidth.value))

  const peekProgress = computed(() => {
    const span = railMin.value - 1 - collapsedWidth.value
    if (span <= 0) return 1
    return Math.min(1, Math.max(0, (peekTrack.value - collapsedWidth.value) / span))
  })

  return { peeking, pulling, peekTrack, peekProgress }
}

interface RailLanding {
  landed: Ref<boolean>
  landRail: () => void
  skipNextEnter: () => void
  keepNextEnter: () => void
}

function useRailLanding(
  options: UseSidebarRailMotionOptions,
  railTarget: ComputedRef<boolean>,
  peeking: ComputedRef<boolean>
): RailLanding & { entering: Ref<boolean> } {
  const { resizing, settled, iconMode } = options
  const landed = ref(railTarget.value)
  const { entering, playEnter, settleEnter } = useRailEnter(options.railEl)

  let railTimer: Timer
  let skipEnter = false

  const landRail = () => {
    globalThis.clearTimeout(railTimer)
    landed.value = railTarget.value
    if (landed.value && iconMode.value) void playEnter()
  }

  const leaveRail = (animated: boolean) => {
    landed.value = false
    const instant = skipEnter
    skipEnter = false
    if (animated && !instant) void playEnter()
    else settleEnter()
  }

  watch(peeking, (on) => {
    globalThis.clearTimeout(railTimer)
    if (on) {
      settleEnter()
      landed.value = false
      return
    }
    if (!railTarget.value || landed.value) return
    if (prefersReducedMotion()) landRail()
    else railTimer = globalThis.setTimeout(landRail, RAIL_SETTLE_MS)
  })

  watch(railTarget, (next) => {
    globalThis.clearTimeout(railTimer)
    if (resizing.value) {
      if (!next) landed.value = false
      return
    }
    const animated = settled.value && !prefersReducedMotion()
    if (!next) return leaveRail(animated)
    settleEnter()
    if (animated) railTimer = globalThis.setTimeout(landRail, RAIL_SETTLE_MS)
    else landed.value = true
  })

  onScopeDispose(() => globalThis.clearTimeout(railTimer))

  return {
    landed,
    entering,
    landRail,
    skipNextEnter: () => (skipEnter = railTarget.value),
    keepNextEnter: () => (skipEnter = false)
  }
}

export function useSidebarRailMotion(
  options: UseSidebarRailMotionOptions
): UseSidebarRailMotionReturn {
  const { iconMode, trackMode, collapsed, tapToExpand, railStyle, innerStyle, railMin } = options

  const railTarget = computed(() => trackMode.value && collapsed.value)
  const { peeking, pulling, peekTrack, peekProgress } = useRailPeek(options)
  const { landed, entering, landRail, skipNextEnter, keepNextEnter } = useRailLanding(
    options,
    railTarget,
    peeking
  )
  const rail = computed(() => iconMode.value && landed.value)
  const collapsing = computed(() => railTarget.value && !landed.value && !peeking.value)

  const expandFromRail = () => {
    skipNextEnter()
    tapToExpand()
    void nextTick(keepNextEnter)
  }

  const onRootTransitionend = (event: globalThis.TransitionEvent) => {
    if (event.target !== event.currentTarget) return
    if (event.propertyName !== 'grid-template-columns') return
    if (collapsing.value) landRail()
  }

  const trackStyle = computed<RailStyle>(() =>
    peeking.value || pulling.value
      ? { gridTemplateColumns: `${peekTrack.value}px`, transition: 'none' }
      : railStyle.value
  )

  const panelStyle = computed<RailStyle>(() => {
    if (pulling.value) {
      return {
        width: `${railMin.value - 1}px`,
        opacity: String(peekProgress.value),
        transition: 'none'
      }
    }
    if (peeking.value) return { opacity: String(peekProgress.value), transition: 'none' }
    return innerStyle.value
  })

  return {
    rail,
    collapsing,
    entering: readonly(entering),
    trackStyle,
    panelStyle,
    expandFromRail,
    onRootTransitionend
  }
}
