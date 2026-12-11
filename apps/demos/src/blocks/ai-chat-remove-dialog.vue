<script setup lang="ts">
  import ConfirmDialog from '@aziontech/ui/confirm-dialog'
  import { computed } from 'vue'

  import { AI_CHAT_COPY, type AiChatCopy } from './ai-chat.ai-chat-copy'

  const props = withDefaults(
    defineProps<{
      /** The title of the conversation Delete removes; empty asks without a name. */
      conversationTitle: string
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
    const name = props.conversationTitle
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
