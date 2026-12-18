import { computed, type ComputedRef, ref, watch } from 'vue'

import type { AgentQuestionStatus } from '../agent-question.vue'
import type { AgentQuestionValues, AnswerRecord } from '../lib/types'

export interface UseAgentQuestionRecordsOptions {
  props: AgentQuestionValues
  answerText: ComputedRef<string>
}

export interface UseAgentQuestionRecordsReturn {
  records: ComputedRef<readonly AnswerRecord[]>
  settledStatus: (record: AnswerRecord) => AgentQuestionStatus
}

export function useAgentQuestionRecords({
  props,
  answerText
}: UseAgentQuestionRecordsOptions): UseAgentQuestionRecordsReturn {
  const records = ref<AnswerRecord[]>([])

  watch(
    () =>
      [
        props.questionNumber,
        props.questionCount,
        props.title,
        props.description,
        answerText.value,
        props.status
      ] as const,
    ([number, count, title, description, answer, status]) => {
      if (number < 1 || count < 2) {
        records.value = []
        return
      }
      const kept = records.value.filter(
        (record) => record.number !== number && record.number <= count
      )
      records.value = [...kept, { number, title, description, answer, status }].sort(
        (a, b) => a.number - b.number
      )
    },
    { immediate: true }
  )

  function settledStatus(record: AnswerRecord): AgentQuestionStatus {
    if (record.number === props.questionNumber) return props.status
    if (record.status !== 'pending' && record.status !== 'running' && record.status !== 'error') {
      return record.status
    }
    return record.answer.trim() ? 'success' : 'skipped'
  }

  return { records: computed(() => records.value), settledStatus }
}
