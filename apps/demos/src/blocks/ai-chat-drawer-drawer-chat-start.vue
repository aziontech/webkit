<script setup lang="ts">
  import EmptyState from '@aziontech/ui/empty-state'
  import Skeleton from '@aziontech/ui/skeleton'
  import SuggestionGroup, { type SuggestionGroupItem } from '@aziontech/ui/suggestion-group'
  import { computed } from 'vue'

  import { CHAT_DRAWER_COPY, type ChatDrawerCopy } from './ai-chat-drawer.chat-drawer-copy'

  const props = withDefaults(
    defineProps<{
      hydrating: boolean
      starters: SuggestionGroupItem[]
      /** The empty state's heading, naming what the conversation is about. */
      title: string
      /** Copy that replaces the English defaults, key by key. */
      labels?: Partial<ChatDrawerCopy>
    }>(),
    { labels: () => ({}) }
  )

  const emit = defineEmits<{
    select: [event: MouseEvent | KeyboardEvent, item: SuggestionGroupItem]
  }>()

  const copy = computed<ChatDrawerCopy>(() => ({ ...CHAT_DRAWER_COPY, ...props.labels }))
</script>

<template>
  <div
    v-if="hydrating"
    role="status"
    :aria-label="copy.loadingConversation"
    class="flex flex-col gap-(--spacing-xl)"
  >
    <template
      v-for="row in 2"
      :key="row"
    >
      <Skeleton
        width="55%"
        height="2.75rem"
        class="self-end"
      />
      <div class="flex flex-col gap-(--spacing-xs)">
        <Skeleton width="90%" />
        <Skeleton :width="row === 2 ? '40%' : '70%'" />
      </div>
    </template>
  </div>
  <div
    v-else
    class="my-auto flex flex-col gap-(--spacing-lg) py-(--spacing-md)"
  >
    <EmptyState
      :heading-level="3"
      :title="title"
      :description="copy.startDescription"
      icon="az az-ask-azion"
      size="small"
    />
    <SuggestionGroup
      :items="starters"
      orientation="vertical"
      variant="ghost"
      @select="(event, item) => emit('select', event, item)"
    />
  </div>
</template>
