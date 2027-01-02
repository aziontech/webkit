<script setup lang="ts">
  import ChatMessage from '@aziontech/ui/chat-message-root'
  import SuggestionGroup, { type SuggestionGroupItem } from '@aziontech/ui/suggestion-group'
  import { computed } from 'vue'

  import { AI_CHAT_COPY, type AiChatCopy } from './ai-chat.ai-chat-copy'

  export interface AiChatThreadEndProps {
    /** The reader's message is sent and no answer has started. */
    waiting?: boolean
    /** Why the last answer failed, empty when it did not. */
    failure?: string
    /** Follow-up questions under the last finished answer. */
    followUps?: SuggestionGroupItem[]
    /** Copy that replaces the English defaults, key by key. */
    labels?: Partial<AiChatCopy>
  }

  const props = withDefaults(defineProps<AiChatThreadEndProps>(), {
    waiting: false,
    failure: '',
    followUps: () => [],
    labels: () => ({})
  })

  const emit = defineEmits<{
    retry: [event: MouseEvent]
    select: [event: MouseEvent, item: SuggestionGroupItem]
  }>()

  const copy = computed<AiChatCopy>(() => ({ ...AI_CHAT_COPY, ...props.labels }))
</script>

<template>
  <ChatMessage
    v-if="waiting"
    :status="failure ? 'error' : 'pending'"
    :error-message="failure || undefined"
    @retry="emit('retry', $event)"
  />
  <SuggestionGroup
    v-if="followUps.length"
    :items="followUps"
    :aria-label="copy.followUps"
    @select="(event, item) => emit('select', event, item)"
  />
</template>
