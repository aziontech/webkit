import type { UseTranslateReturn } from '../../../../composables/use-translate'
import type { AgentQuestionStatus } from '../agent-question.vue'

export function outcomeOf(
  status: AgentQuestionStatus,
  answer: string,
  t: UseTranslateReturn['t']
): string {
  if (status === 'success') {
    return answer.trim()
      ? t('agentQuestion.answered', { answer: `⁨${answer}⁩` })
      : t('agentQuestion.answeredWithoutValue')
  }
  if (status === 'skipped') return t('agentQuestion.skipped')
  if (status === 'canceled') return t('agentQuestion.canceled')
  return ''
}
