import { computed, type ComputedRef, watch } from 'vue'

import { useAnnouncer } from '../../../../composables/use-announcer/use-announcer'
import type { UseTranslateReturn } from '../../../../composables/use-translate'
import type { AgentQuestionStatus } from '../agent-question.vue'
import { outcomeOf } from '../lib/outcome'
import type { AgentQuestionValues, AnswerRecord } from '../lib/types'

export interface UseAgentQuestionOutcomeOptions {
  props: AgentQuestionValues
  answerText: ComputedRef<string>
  reviewed: ComputedRef<AnswerRecord | undefined>
  settledStatus: (record: AnswerRecord) => AgentQuestionStatus
  t: UseTranslateReturn['t']
}

export interface UseAgentQuestionOutcomeReturn {
  shownOutcome: ComputedRef<string>
  shownSeverity: ComputedRef<'neutral' | 'success'>
}

export function useAgentQuestionOutcome({
  props,
  answerText,
  reviewed,
  settledStatus,
  t
}: UseAgentQuestionOutcomeOptions): UseAgentQuestionOutcomeReturn {
  const { announce } = useAnnouncer()
  const outcomeLabel = computed<string>(() => outcomeOf(props.status, answerText.value, t))
  const outcomeSeverity = computed<'neutral' | 'success'>(() =>
    props.status === 'success' ? 'success' : 'neutral'
  )

  watch(outcomeLabel, (text) => announce(text))

  const shownOutcome = computed<string>(() =>
    reviewed.value
      ? outcomeOf(settledStatus(reviewed.value), reviewed.value.answer, t)
      : outcomeLabel.value
  )
  const shownSeverity = computed<'neutral' | 'success'>(() =>
    reviewed.value
      ? settledStatus(reviewed.value) === 'success'
        ? 'success'
        : 'neutral'
      : outcomeSeverity.value
  )

  return { shownOutcome, shownSeverity }
}
