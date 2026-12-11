<script setup lang="ts">
  import SuggestionGroup, { type SuggestionGroupItem } from '@aziontech/ui/suggestion-group'
  import { computed } from 'vue'

  import { AI_CHAT_COPY, type AiChatCopy } from './ai-chat.ai-chat-copy'

  const props = withDefaults(
    defineProps<{
      starters: SuggestionGroupItem[]
      /** Copy that replaces the English defaults, key by key. */
      labels?: Partial<AiChatCopy>
    }>(),
    { labels: () => ({}) }
  )

  const emit = defineEmits<{
    select: [event: MouseEvent | KeyboardEvent, item: SuggestionGroupItem]
  }>()

  defineSlots<{ default(): unknown }>()

  const copy = computed<AiChatCopy>(() => ({ ...AI_CHAT_COPY, ...props.labels }))

  const START_CLASS =
    'flex min-h-0 flex-1 flex-col overflow-y-auto px-(--spacing-md) pt-(--spacing-2xl) ' +
    'pb-[max(var(--spacing-sm),env(safe-area-inset-bottom))]'
</script>

<template>
  <div :class="START_CLASS">
    <div
      class="mx-auto flex w-full max-w-(--container-2xl) flex-col gap-(--spacing-md) max-md:flex-1 md:my-auto"
    >
      <div class="flex items-center justify-center max-md:flex-1 md:pb-(--spacing-sm)">
        <h2 class="text-center text-title-md text-(--text-default)">{{ copy.startTitle }}</h2>
      </div>
      <div class="flex md:order-last md:justify-center">
        <div class="max-md:hidden">
          <SuggestionGroup
            :items="starters"
            @select="(event, item) => emit('select', event, item)"
          />
        </div>
        <div class="w-full md:hidden">
          <SuggestionGroup
            :items="starters"
            orientation="vertical"
            variant="ghost"
            @select="(event, item) => emit('select', event, item)"
          />
        </div>
      </div>
      <div class="flex flex-col gap-(--spacing-xs)">
        <slot />
      </div>
    </div>
    <p
      data-testid="ai-chat__disclaimer"
      class="pt-(--spacing-sm) text-center text-body-xs text-(--text-muted)"
    >
      {{ copy.disclaimer }}
    </p>
  </div>
</template>
