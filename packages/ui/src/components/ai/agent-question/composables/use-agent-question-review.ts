import { computed, type ComputedRef, nextTick, ref, watch } from 'vue'

import { useAnnouncer } from '../../../../composables/use-announcer/use-announcer'
import type { UseTranslateReturn } from '../../../../composables/use-translate'
import type { AgentQuestionStatus } from '../agent-question.vue'
import { outcomeOf } from '../lib/outcome'
import type { AgentQuestionValues, AnswerRecord } from '../lib/types'

export interface UseAgentQuestionReviewOptions {
  props: AgentQuestionValues
  asking: ComputedRef<boolean>
  records: ComputedRef<readonly AnswerRecord[]>
  settledStatus: (record: AnswerRecord) => AgentQuestionStatus
  t: UseTranslateReturn['t']
}

export interface UseAgentQuestionReviewReturn {
  reviewable: ComputedRef<boolean>
  reviewed: ComputedRef<AnswerRecord | undefined>
  shownTitle: ComputedRef<string>
  shownDescription: ComputedRef<string>
  reviewedIndex: ComputedRef<number>
  onReview: (event: MouseEvent | KeyboardEvent, id: string) => Promise<void>
}

export function useAgentQuestionReview({
  props,
  asking,
  records,
  settledStatus,
  t
}: UseAgentQuestionReviewOptions): UseAgentQuestionReviewReturn {
  const { announce } = useAnnouncer()
  const reviewNumber = ref<number>(0)

  watch(
    () => [props.questionNumber, props.status] as const,
    ([number]) => {
      reviewNumber.value = number
    },
    { immediate: true }
  )

  const reviewable = computed<boolean>(() => !asking.value && records.value.length > 1)
  const reviewed = computed<AnswerRecord | undefined>(() =>
    reviewable.value && reviewNumber.value !== props.questionNumber
      ? records.value.find((record) => record.number === reviewNumber.value)
      : undefined
  )
  const reviewedIndex = computed<number>(() =>
    records.value.findIndex(
      (record) => record.number === (reviewed.value?.number ?? props.questionNumber)
    )
  )
  const shownTitle = computed<string>(
    () => (reviewed.value?.title ?? props.title) || t('agentQuestion.untitled')
  )
  const shownDescription = computed<string>(() => reviewed.value?.description ?? props.description)

  async function onReview(event: MouseEvent | KeyboardEvent, id: string): Promise<void> {
    const step = id === 'next' ? 1 : -1
    const target = records.value[reviewedIndex.value + step]
    const control = event.currentTarget instanceof HTMLElement ? event.currentTarget : null
    const group = control?.closest('[data-slot="button-group"]')
    if (!target) return
    reviewNumber.value = target.number
    announce(
      t('agentQuestion.reviewed', {
        index: target.number,
        count: props.questionCount,
        title: target.title || t('agentQuestion.untitled'),
        outcome: outcomeOf(settledStatus(target), target.answer, t)
      })
    )
    await nextTick()
    if (control && !control.hasAttribute('disabled')) return
    group?.querySelector<HTMLElement>('[data-slot="button-group-item"]:not([disabled])')?.focus()
  }

  return {
    reviewable,
    reviewed,
    shownTitle,
    shownDescription,
    reviewedIndex,
    onReview
  }
}
