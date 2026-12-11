import type { ChatMessageStatus } from '@aziontech/ui/chat-message'
import type { PromptInputStatus } from '@aziontech/ui/prompt-input'
import { type AiChatMessage, hasAnswer } from '@aziontech/ui/utils/ai-chat'
import { computed, type ComputedRef, type MaybeRefOrGetter, toValue } from 'vue'

import type { AiChatCopy } from './ai-chat.ai-chat-copy'
import { failureText } from './ai-chat.ai-chat-failure'

export interface UseTurnStatusOptions {
  /** The user and assistant turns, oldest first. */
  turns: MaybeRefOrGetter<AiChatMessage[]>
  /** The assistant is responding. */
  loading: MaybeRefOrGetter<boolean>
  /** Why the last response failed. */
  error: MaybeRefOrGetter<unknown>
  /** The copy the failure sentence comes from. */
  copy: MaybeRefOrGetter<AiChatCopy>
  /** Ids of the turns the reader stopped. */
  stoppedIds: MaybeRefOrGetter<ReadonlySet<string>>
}

export interface UseTurnStatusReturn {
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

export function useTurnStatus(options: UseTurnStatusOptions): UseTurnStatusReturn {
  const last = computed(() => {
    const turns = toValue(options.turns)
    return turns[turns.length - 1]
  })
  const failure = computed(() => failureText(toValue(options.error), toValue(options.copy)))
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
