<script setup lang="ts">
  import Button from '@aziontech/ui/button'
  import type { ConversationHistoryItem } from '@aziontech/ui/conversation-history'
  import ListState from '@aziontech/ui/list-state'
  import { computed } from 'vue'

  import { AI_CHAT_COPY, type AiChatCopy } from './ai-chat.ai-chat-copy'
  import type { AiChatProject, AiChatThread } from './ai-chat.ai-chat-history'
  import type { AiChatThreadActionEmits } from './ai-chat.ai-chat-thread-actions'
  import AiChatHistoryList from './ai-chat-history-list.vue'

  const props = withDefaults(
    defineProps<{
      /** The conversations the search and the project filter leave. */
      threads: AiChatThread[]
      projectMap: Map<string, AiChatProject>
      viewMode: 'detailed' | 'compact'
      /** A search or a project narrows the list, so no conversation reads as no match. */
      filtered: boolean
      /** Reference time the list groups by; empty uses the current time. */
      now?: string | number | Date
      /** Copy that replaces the English defaults, key by key. */
      labels?: Partial<AiChatCopy>
    }>(),
    { now: undefined, labels: () => ({}) }
  )

  const emit = defineEmits<AiChatThreadActionEmits & { clear: [event: MouseEvent] }>()

  const active = defineModel<string | null>({ required: true })
  const settledOpen = defineModel<boolean>('settledOpen', { required: true })

  const copy = computed<AiChatCopy>(() => ({ ...AI_CHAT_COPY, ...props.labels }))
  const threadMap = computed(() => new Map(props.threads.map((item) => [item.id, item])))

  const toHistoryItem = (thread: AiChatThread): ConversationHistoryItem => ({
    id: thread.id,
    title: thread.title,
    updatedAt: thread.updatedAt,
    description: props.viewMode === 'detailed' ? thread.environment : undefined
  })

  const activeItems = computed(() =>
    props.threads.filter((item) => !item.settled && !item.snoozed).map(toHistoryItem)
  )
  const snoozedItems = computed(() =>
    props.threads.filter((item) => item.snoozed && !item.settled).map(toHistoryItem)
  )
  const settledItems = computed(() =>
    props.threads.filter((item) => item.settled).map(toHistoryItem)
  )

  const listBindings = computed(() => ({
    threadMap: threadMap.value,
    projectMap: props.projectMap,
    viewMode: props.viewMode,
    now: props.now,
    labels: props.labels,
    onSnooze: (event: MouseEvent | KeyboardEvent, key: string) => emit('snooze', event, key),
    onSettle: (event: MouseEvent | KeyboardEvent, key: string) => emit('settle', event, key),
    onDiscard: (event: MouseEvent | KeyboardEvent, key: string) => emit('discard', event, key)
  }))
</script>

<template>
  <div class="flex flex-col gap-(--spacing-sm)">
    <ListState
      v-if="filtered || threads.length"
      :count="threads.length"
      :filtered="filtered"
      :no-match="copy.noMatchingConversations"
      :no-match-description="copy.noMatchingConversationsDescription"
    >
      <template #no-match-actions>
        <Button
          :label="copy.clearFilters"
          variant="secondary"
          size="small"
          @click="(event: MouseEvent) => emit('clear', event)"
        />
      </template>
    </ListState>

    <AiChatHistoryList
      v-if="activeItems.length || (!threads.length && !filtered)"
      v-model="active"
      :items="activeItems"
      v-bind="listBindings"
    />

    <div
      v-if="snoozedItems.length"
      class="flex flex-col gap-(--spacing-2xs) pt-(--spacing-xs)"
    >
      <span class="px-(--spacing-xs) text-label-xs text-(--text-muted)">
        {{ copy.snoozedCount(snoozedItems.length) }}
      </span>
      <AiChatHistoryList
        v-model="active"
        :items="snoozedItems"
        :aria-label="copy.snoozedConversations"
        v-bind="listBindings"
      />
    </div>

    <div
      v-if="settledItems.length"
      class="flex flex-col gap-(--spacing-2xs) pt-(--spacing-xs)"
    >
      <Button
        :label="copy.settledCount(settledItems.length)"
        :icon="settledOpen ? 'az az-chevron-down' : 'az az-chevron-right'"
        icon-position="trailing"
        variant="ghost"
        size="small"
        class="w-full"
        :aria-expanded="settledOpen"
        @click="settledOpen = !settledOpen"
      />
      <AiChatHistoryList
        v-if="settledOpen"
        v-model="active"
        :items="settledItems"
        :aria-label="copy.settledConversations"
        v-bind="listBindings"
      />
    </div>
  </div>
</template>
