import { onScopeDispose, readonly, type Ref, ref, type ShallowRef } from 'vue'

export const MOTION_MS = 4800

export interface UseMotionClockReturn {
  moving: Readonly<Ref<boolean>>
  start: () => boolean
  stop: () => void
}

export function useMotionClock(
  canvasEl: Readonly<ShallowRef<HTMLCanvasElement | null>>,
  onFrame: (time: number) => void,
  onSettle: () => void
): UseMotionClockReturn {
  const moving = ref(false)
  let clock: Animation | null = null
  let frame = 0

  function stop() {
    if (frame) cancelAnimationFrame(frame)
    frame = 0
    clock?.cancel()
    clock = null
    moving.value = false
  }

  function tick() {
    const time = Number(clock?.currentTime ?? MOTION_MS)
    if (!clock || clock.playState !== 'running' || time >= MOTION_MS) {
      stop()
      onSettle()
      return
    }
    onFrame(time)
    frame = requestAnimationFrame(tick)
  }

  function start() {
    const canvas = canvasEl.value
    if (!canvas || typeof canvas.animate !== 'function') return false
    stop()
    clock = canvas.animate([{ opacity: 1 }, { opacity: 1 }], { duration: MOTION_MS })
    moving.value = true
    frame = requestAnimationFrame(tick)
    return true
  }

  onScopeDispose(stop)

  return { moving: readonly(moving), start, stop }
}
