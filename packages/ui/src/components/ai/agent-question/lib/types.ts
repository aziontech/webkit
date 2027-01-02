import type { AgentQuestionProps, AgentQuestionStatus } from '../agent-question.vue'

export type AgentQuestionValues = Readonly<Required<AgentQuestionProps>>

export interface AnswerRecord {
  number: number
  title: string
  description: string
  answer: string
  status: AgentQuestionStatus
}
