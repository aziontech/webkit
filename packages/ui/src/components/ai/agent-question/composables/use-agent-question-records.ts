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
  markSkipped: (skipped: boolean) => void
}

export function useAgentQuestionRecords({
  props,
  answerText
}: UseAgentQuestionRecordsOptions): UseAgentQuestionRecordsReturn {
  const records = ref<AnswerRecord[]>([])
  const skippedNumbers = ref<number[]>([])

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
        skippedNumbers.value = []
        return
      }
      skippedNumbers.value = skippedNumbers.value.filter((skipped) => skipped <= count)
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
    if (skippedNumbers.value.includes(record.number)) return 'skipped'
    return record.answer.trim() ? 'success' : 'skipped'
  }

  function markSkipped(skipped: boolean): void {
    const others = skippedNumbers.value.filter((number) => number !== props.questionNumber)
    skippedNumbers.value = skipped ? [...others, props.questionNumber] : others
  }

  return { records: computed(() => records.value), settledStatus, markSkipped }
}
