<script setup lang="ts">
  import ConversationHistory, {
    type ConversationHistoryItem
  } from '@aziontech/ui/conversation-history'

  import type { AiChatCopy } from './ai-chat.ai-chat-copy'
  import type { AiChatProject, AiChatThread } from './ai-chat.ai-chat-history'
  import type { AiChatThreadActionEmits } from './ai-chat.ai-chat-thread-actions'
  import AiChatHistoryActions from './ai-chat-history-actions.vue'
  import AiChatHistoryRow from './ai-chat-history-row.vue'

  defineOptions({ inheritAttrs: false })

  withDefaults(
    defineProps<{
      items: ConversationHistoryItem[]
      threadMap: Map<string, AiChatThread>
      projectMap: Map<string, AiChatProject>
      viewMode: 'detailed' | 'compact'
      /** Reference time the list groups by; empty uses the current time. */
      now?: string | number | Date
      /** Copy that replaces the English defaults, key by key. */
      labels?: Partial<AiChatCopy>
    }>(),
    { now: undefined, labels: () => ({}) }
  )

  const emit = defineEmits<AiChatThreadActionEmits>()

  const active = defineModel<string | null>({ required: true })

  const DETAILED_CLASS =
    '[--conversation-history-item-actions-top:calc(var(--spacing-xs)+0.6875rem)]'
</script>

<template>
  <div :class="viewMode === 'detailed' ? DETAILED_CLASS : undefined">
    <ConversationHistory
      v-bind="$attrs"
      v-model="active"
      :items="items"
      :now="now"
    >
      <template #item="{ item }">
        <AiChatHistoryRow
          v-if="threadMap.get(item.id)"
          :thread="threadMap.get(item.id)!"
          :project="projectMap.get(threadMap.get(item.id)!.projectId)"
          :view-mode="viewMode"
          :labels="labels"
        />
      </template>
      <template #item-actions="{ item }">
        <AiChatHistoryActions
          v-if="threadMap.get(item.id)"
          :thread="threadMap.get(item.id)!"
          :labels="labels"
          @snooze="(event, id) => emit('snooze', event, id)"
          @settle="(event, id) => emit('settle', event, id)"
          @discard="(event, id) => emit('discard', event, id)"
        />
      </template>
    </ConversationHistory>
  </div>
</template>
