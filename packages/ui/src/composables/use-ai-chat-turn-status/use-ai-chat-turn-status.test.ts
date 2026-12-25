import { describe, expect, it } from 'vitest'
import { effectScope, ref, shallowRef } from 'vue'

import type { AiChatMessage } from '../../utils/ai-chat'
import { useAiChatTurnStatus } from './index'

const user: AiChatMessage = { id: 'u1', role: 'user', parts: [{ type: 'text', content: 'Hi' }] }
const answer: AiChatMessage = {
  id: 'a1',
  role: 'assistant',
  parts: [{ type: 'text', content: 'Hello' }]
}
const empty: AiChatMessage = { id: 'a2', role: 'assistant', parts: [] }

const setup = (turns: AiChatMessage[]) => {
  const state = {
    turns: shallowRef(turns),
    loading: ref(false),
    error: ref<unknown>(null),
    stoppedIds: ref<ReadonlySet<string>>(new Set())
  }
  const scope = effectScope()
  const status = scope.run(() =>
    useAiChatTurnStatus({
      turns: state.turns,
      loading: state.loading,
      error: state.error,
      interruptedText: 'The answer was interrupted.',
      stoppedIds: state.stoppedIds
    })
  )!
  return { state, status, scope }
}

describe('useAiChatTurnStatus', () => {
  it('waits on a reader turn and streams once the answer has text', () => {
    const { state, status } = setup([user])
    state.loading.value = true
    expect(status.waiting.value).toBe(true)
    expect(status.state.value).toBe('pending')
    state.turns.value = [user, empty]
    expect(status.statusOf(empty)).toBe('pending')
    state.turns.value = [user, answer]
    expect(status.state.value).toBe('streaming')
    expect(status.statusOf(answer)).toBe('streaming')
    expect(status.statusOf(user)).toBe('success')
  })

  it('marks the last answer failed and names the failure', () => {
    const { state, status } = setup([user, answer])
    state.error.value = new Error('network')
    expect(status.failure.value).toBe('The answer was interrupted.')
    expect(status.statusOf(answer)).toBe('error')
    state.error.value = 'Quota reached.'
    expect(status.failure.value).toBe('Quota reached.')
  })

  it('offers the finished answer unless the reader stopped it', () => {
    const { state, status } = setup([user, answer])
    expect(status.state.value).toBe('ready')
    expect(status.lastAnswer.value).toBe(answer)
    state.stoppedIds.value = new Set(['a1'])
    expect(status.stopped(answer)).toBe(true)
    expect(status.lastAnswer.value).toBeNull()
  })
})
