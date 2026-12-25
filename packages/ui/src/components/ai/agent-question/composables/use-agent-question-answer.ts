import { computed, type ComputedRef, type Ref } from 'vue'

import type { UseTranslateReturn } from '../../../../composables/use-translate'
import type { AgentQuestionValues } from '../lib/types'

export interface UseAgentQuestionAnswerOptions {
  props: AgentQuestionValues
  model: Ref<string | string[]>
  t: UseTranslateReturn['t']
}

export interface UseAgentQuestionAnswerReturn {
  asking: ComputedRef<boolean>
  running: ComputedRef<boolean>
  filled: ComputedRef<boolean>
  text: ComputedRef<string>
  yesLabel: ComputedRef<string>
  noLabel: ComputedRef<string>
  errorText: ComputedRef<string>
  answerText: ComputedRef<string>
}

export function useAgentQuestionAnswer({
  props,
  model,
  t
}: UseAgentQuestionAnswerOptions): UseAgentQuestionAnswerReturn {
  const asking = computed<boolean>(
    () => props.status === 'pending' || props.status === 'running' || props.status === 'error'
  )
  const running = computed<boolean>(() => props.status === 'running')
  const filled = computed<boolean>(() =>
    Array.isArray(model.value) ? model.value.length > 0 : model.value.trim() !== ''
  )
  const text = computed<string>({
    get: () => (Array.isArray(model.value) ? '' : model.value),
    set: (value) => {
      model.value = value
    }
  })
  const yesLabel = computed<string>(() => props.submitLabel || t('agentQuestion.yes'))
  const noLabel = computed<string>(() => props.declineLabel || t('agentQuestion.no'))
  const errorText = computed<string>(() =>
    props.status === 'error' ? props.error || t('agentQuestion.error') : ''
  )
  const answerText = computed<string>(() => {
    if (props.type === 'confirm') {
      if (model.value === 'yes') return yesLabel.value
      if (model.value === 'no') return noLabel.value
    }
    if (props.type === 'choice') {
      const picked = Array.isArray(model.value) ? model.value : [model.value]
      const labels = props.options
        .filter((item) => picked.includes(item.value))
        .map((item) => item.label)
      if (labels.length) return labels.join(', ')
    }
    return Array.isArray(model.value) ? model.value.join(', ') : model.value
  })

  return {
    asking,
    running,
    filled,
    text,
    yesLabel,
    noLabel,
    errorText,
    answerText
  }
}
