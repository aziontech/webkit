import type { LogViewerStep } from '@aziontech/ui/log-viewer'
import { onScopeDispose, readonly, type Ref, ref } from 'vue'

const SPLASH_MS = 3500
const PACE = 0.4
const MIN_STEP_MS = 1200
const STEP_GAP_MS = 400

export interface UseCreateFlowRunReturn {
  steps: Readonly<Ref<readonly LogViewerStep[]>>
  start: () => void
}

const lineDelay = (step: LogViewerStep) => {
  const seconds = Number.parseFloat(step.duration ?? '') || 3
  const total = Math.max(MIN_STEP_MS, seconds * 1000 * PACE)
  return total / Math.max(1, step.lines.length)
}

const pending = (step: LogViewerStep): LogViewerStep => ({
  ...step,
  status: 'pending',
  duration: '',
  lines: []
})

export function useCreateFlowRun(
  script: LogViewerStep[],
  onComplete: () => void
): UseCreateFlowRunReturn {
  const steps = ref<LogViewerStep[]>(script.map(pending))
  let timer: ReturnType<typeof setTimeout> | undefined

  const play = (index: number, shown: number) => {
    const step = script[index]
    if (!step) {
      onComplete()
      return
    }
    const done = shown >= step.lines.length
    steps.value = steps.value.map((current, at) => {
      if (at !== index) return current
      return done
        ? step
        : { ...step, status: 'running', duration: '', lines: step.lines.slice(0, shown) }
    })
    timer = done
      ? setTimeout(() => play(index + 1, 0), STEP_GAP_MS)
      : setTimeout(() => play(index, shown + 1), lineDelay(step))
  }

  const start = () => {
    clearTimeout(timer)
    steps.value = script.map(pending)
    timer = setTimeout(() => play(0, 0), SPLASH_MS)
  }

  onScopeDispose(() => clearTimeout(timer))

  return { steps: readonly(steps) as Readonly<Ref<readonly LogViewerStep[]>>, start }
}
