import { useModelBindings, type UseModelBindingsValue } from '@aziontech/ui/use-model-bindings'
import { queueItemOf } from '@aziontech/ui/utils/ai-chat'
import { computed, type ComputedRef, type MaybeRefOrGetter, type Ref, toValue } from 'vue'

import { type AiChatResolvedProps, composerPropsOf } from './ai-chat.ai-chat-bindings'

export interface UseChatComposerBindingsOptions<T extends Record<string, Ref>, S extends string> {
  /** The props of the chat. */
  props: AiChatResolvedProps
  /** Where the composer is: ready, sending or streaming. */
  state: MaybeRefOrGetter<S>
  /** The composer sends while a response runs. */
  queueable: MaybeRefOrGetter<boolean>
  /** Every `v-model` of the composer, by name. */
  models: T
}

export interface UseChatComposerBindingsReturn<T extends Record<string, Ref>, S extends string> {
  /** The props and models both places of the composer bind. */
  composer: ComputedRef<
    ReturnType<typeof composerPropsOf> &
      UseModelBindingsValue<T> & {
        state: S
        queueable: boolean
        retryable: boolean
        queued: ReturnType<typeof queueItemOf>[]
      }
  >
}

export function useChatComposerBindings<T extends Record<string, Ref>, S extends string>({
  props,
  state,
  queueable,
  models
}: UseChatComposerBindingsOptions<T, S>): UseChatComposerBindingsReturn<T, S> {
  const bindings = useModelBindings(models)
  const composer = computed(() => ({
    ...composerPropsOf(props),
    ...bindings.value,
    state: toValue(state),
    queueable: toValue(queueable),
    retryable: props.interruptErrors.some((error) => error.retryable !== false),
    queued: (props.queue ?? []).map(queueItemOf)
  }))
  return { composer }
}
