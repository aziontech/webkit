import { useEventListener } from '@vueuse/core'
import { computed, type ComputedRef, nextTick, type Ref, ref } from 'vue'

import type { UseTranslateReturn } from '../../../../composables/use-translate'
import type { AgentQuestionValues } from '../lib/types'

export interface UseAgentQuestionSubmitOptions {
  props: AgentQuestionValues
  model: Ref<string | string[]>
  rootEl: Ref<HTMLElement | null>
  formEl: Ref<HTMLFormElement | null>
  asking: ComputedRef<boolean>
  running: ComputedRef<boolean>
  filled: ComputedRef<boolean>
  errorText: ComputedRef<string>
  emitSubmit: (event: Event, value: string | string[]) => void
  t: UseTranslateReturn['t']
}

export interface UseAgentQuestionSubmitReturn {
  fieldError: ComputedRef<string>
  onSubmit: (event: Event) => Promise<void>
  onConfirm: (event: MouseEvent, value: 'yes' | 'no') => void
  resetSubmitted: () => void
}

export function useAgentQuestionSubmit({
  props,
  model,
  rootEl,
  formEl,
  asking,
  running,
  filled,
  errorText,
  emitSubmit,
  t
}: UseAgentQuestionSubmitOptions): UseAgentQuestionSubmitReturn {
  const submitted = ref<boolean>(false)
  const requiredText = computed<string>(() => {
    if (!submitted.value || filled.value || !asking.value || props.type === 'confirm') return ''
    return t(props.type === 'text' ? 'agentQuestion.enterAnswer' : 'agentQuestion.pickAnswer')
  })
  const fieldError = computed<string>(() => requiredText.value || errorText.value)

  async function onSubmit(event: Event): Promise<void> {
    if (running.value || !asking.value) return
    if (!filled.value) {
      submitted.value = true
      await nextTick()
      rootEl.value?.querySelector<HTMLElement>('input:not([disabled])')?.focus()
      return
    }
    emitSubmit(event, model.value)
  }

  function onKeydown(event: KeyboardEvent): void {
    const type = event.target instanceof HTMLInputElement ? event.target.type : ''
    if (event.key !== 'Enter' || (type !== 'radio' && type !== 'checkbox')) return
    event.preventDefault()
    onSubmit(event)
  }

  useEventListener(formEl, 'keydown', onKeydown)

  function onConfirm(event: MouseEvent, value: 'yes' | 'no'): void {
    if (running.value || !asking.value) return
    model.value = value
    emitSubmit(event, value)
  }

  function resetSubmitted(): void {
    submitted.value = false
  }

  return { fieldError, onSubmit, onConfirm, resetSubmitted }
}
