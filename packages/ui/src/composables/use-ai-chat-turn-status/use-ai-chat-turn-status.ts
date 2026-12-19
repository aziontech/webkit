import { computed, type ComputedRef, type MaybeRefOrGetter, toValue } from 'vue'

import type { ChatMessageStatus } from '../../components/ai/chat-message/injection-key'
import type { PromptInputStatus } from '../../components/ai/prompt-input/types'
import { type AiChatMessage, hasAnswer } from '../../utils/ai-chat'

export interface UseAiChatTurnStatusOptions {
  /** The user and assistant turns, oldest first. */
  turns: MaybeRefOrGetter<AiChatMessage[]>
  /** The assistant is responding. */
  loading: MaybeRefOrGetter<boolean>
  /** Why the last response failed. */
  error: MaybeRefOrGetter<unknown>
  /** The sentence a failure without a message of its own shows. */
  interruptedText: MaybeRefOrGetter<string>
  /** Ids of the turns the reader stopped. */
  stoppedIds: MaybeRefOrGetter<ReadonlySet<string>>
}

export interface UseAiChatTurnStatusReturn {
  /** The newest turn. */
  last: ComputedRef<AiChatMessage | undefined>
  /** Why the last response failed, or empty. */
  failure: ComputedRef<string>
  /** The last turn is the reader's and no answer has started. */
  waiting: ComputedRef<boolean>
  /** The composer state. */
  state: ComputedRef<PromptInputStatus>
  /** The newest answer when it finished, or null. */
  lastAnswer: ComputedRef<AiChatMessage | null>
  /** The status a turn renders with. */
  statusOf: (turn: AiChatMessage) => ChatMessageStatus
  /** Whether the reader stopped a turn. */
  stopped: (turn: AiChatMessage) => boolean
}

export function useAiChatTurnStatus(
  options: UseAiChatTurnStatusOptions
): UseAiChatTurnStatusReturn {
  const last = computed(() => {
    const turns = toValue(options.turns)
    return turns[turns.length - 1]
  })
  const failure = computed(() => {
    const error = toValue(options.error)
    if (!error) return ''
    if (typeof error === 'string') return error
    return toValue(options.interruptedText)
  })
  const waiting = computed(
    () => (toValue(options.loading) || !!failure.value) && last.value?.role === 'user'
  )

  const statusOf = (turn: AiChatMessage): ChatMessageStatus => {
    if (turn.role === 'user' || turn !== last.value) return 'success'
    if (failure.value) return 'error'
    if (toValue(options.loading)) return hasAnswer(turn) ? 'streaming' : 'pending'
    return 'success'
  }

  const state = computed<PromptInputStatus>(() => {
    if (!toValue(options.loading)) return 'ready'
    return last.value?.role === 'assistant' && hasAnswer(last.value) ? 'streaming' : 'pending'
  })

  const stopped = (turn: AiChatMessage) =>
    Boolean(turn.metadata?.stopped) || toValue(options.stoppedIds).has(turn.id)

  const lastAnswer = computed(() =>
    last.value?.role === 'assistant' && statusOf(last.value) === 'success' && !stopped(last.value)
      ? last.value
      : null
  )

  return { last, failure, waiting, state, lastAnswer, statusOf, stopped }
}
