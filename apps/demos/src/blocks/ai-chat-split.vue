<script setup lang="ts">
  import ResizablePane from '@aziontech/ui/resizable-pane'
  import Resizable from '@aziontech/ui/resizable-root'
  import { computed } from 'vue'

  import { AI_CHAT_COPY, type AiChatCopy } from './ai-chat.ai-chat-copy'

  const props = withDefaults(
    defineProps<{
      split: boolean
      /** Copy that replaces the English defaults, key by key. */
      labels?: Partial<AiChatCopy>
    }>(),
    { labels: () => ({}) }
  )

  defineSlots<{
    /** The conversation column. */
    default(): unknown
    /** The resizable handle and pane beside it. */
    canvas?(): unknown
  }>()

  const copy = computed<AiChatCopy>(() => ({ ...AI_CHAT_COPY, ...props.labels }))
</script>

<template>
  <component
    :is="split ? Resizable : 'div'"
    :aria-label="split ? copy.conversationAndArtifact : undefined"
    class="flex min-h-0 min-w-0 flex-1"
  >
    <component
      :is="split ? ResizablePane : 'div'"
      v-bind="split ? { min: 320 } : {}"
      class="relative flex min-h-0 min-w-0 flex-1 flex-col"
    >
      <slot />
    </component>
    <slot name="canvas" />
  </component>
</template>
