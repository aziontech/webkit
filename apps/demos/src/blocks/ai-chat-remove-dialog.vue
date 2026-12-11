<script setup lang="ts">
  import ConfirmDialog from '@aziontech/ui/confirm-dialog'
  import { computed } from 'vue'

  import { AI_CHAT_COPY, type AiChatCopy } from './ai-chat.ai-chat-copy'
  import { sampleThreads } from './ai-chat.sample'

  const props = withDefaults(
    defineProps<{
      conversationKey: string | null
      /** Copy that replaces the English defaults, key by key. */
      labels?: Partial<AiChatCopy>
    }>(),
    { labels: () => ({}) }
  )

  const emit = defineEmits<{
    confirm: [event: MouseEvent]
  }>()

  const open = defineModel<boolean>('open', { default: false })

  const copy = computed<AiChatCopy>(() => ({ ...AI_CHAT_COPY, ...props.labels }))

  const title = computed(() => {
    const name = sampleThreads.find((thread) => thread.id === props.conversationKey)?.title
    return name ? copy.value.deleteTitle(name) : copy.value.deleteUnnamedTitle
  })
</script>

<template>
  <ConfirmDialog
    v-model:open="open"
    :title="title"
    :description="copy.deleteDescription"
    :confirm-label="copy.delete"
    @confirm="(event: MouseEvent) => emit('confirm', event)"
  />
</template>
