import { useAsyncRun } from '@aziontech/ui/use-async-run'
import { type MaybeRefOrGetter, onScopeDispose, toValue, useId, watch } from 'vue'

import type { ReleaseImpactCopy } from '../lib/release-impact-copy'

/** How the last release run ended, as the page reads it from its props. */
export type ReleaseRunOutcome = '' | 'failed' | 'succeeded'

/** Options of `useReleaseRun`. */
export interface UseReleaseRunOptions {
  /** The release is deploying. */
  deploying: MaybeRefOrGetter<boolean>
  /** How the last run ended, empty while it runs or after Edit. */
  outcome: MaybeRefOrGetter<ReleaseRunOutcome>
  /** Why the last run failed. */
  deployError: MaybeRefOrGetter<string>
  /** The resources the run deploys, at their versions, as one sentence. */
  releaseLine: MaybeRefOrGetter<string>
  /** The page copy. */
  copy: MaybeRefOrGetter<ReleaseImpactCopy>
  /** Edit on the run toast, when the page is not on screen. */
  onEdit: () => void
  /** Redeploy on the run toast, when the page is not on screen. */
  onRestart: () => void
}

export function useReleaseRun(options: UseReleaseRunOptions): void {
  const id = `release-impact-run-${useId()}`
  const { startRun, settleRun } = useAsyncRun()
  let mounted = true
  const reportsInline = () =>
    !toValue(options.deploying) && mounted && globalThis.document?.visibilityState !== 'hidden'

  watch(
    () => toValue(options.deploying),
    (running) => {
      if (!running) return
      const copy = toValue(options.copy)
      startRun({
        id,
        kind: 'deploy',
        label: copy.runLabel,
        running: {
          title: copy.runToastTitle,
          description: copy.runToastDescription(toValue(options.releaseLine))
        },
        reportsInline,
        onEdit: options.onEdit,
        onRestart: options.onRestart
      })
    },
    { immediate: true }
  )

  watch(
    () => toValue(options.outcome),
    (next) => {
      const copy = toValue(options.copy)
      if (next === 'failed') {
        const error = toValue(options.deployError)
        settleRun(id, {
          status: 'failed',
          error,
          message: { title: copy.runFailedTitle, description: error }
        })
      } else if (next === 'succeeded') {
        settleRun(id, {
          status: 'succeeded',
          message: {
            title: copy.runSucceededTitle,
            description: copy.runSucceededDescription(toValue(options.releaseLine))
          }
        })
      }
    }
  )

  onScopeDispose(() => {
    mounted = false
  })
}
