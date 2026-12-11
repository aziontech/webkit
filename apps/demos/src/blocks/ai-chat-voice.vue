<script setup lang="ts">
  import Button from '@aziontech/ui/button'
  import StatusIndicator from '@aziontech/ui/status-indicator'
  import { computed, ref } from 'vue'

  import { AI_CHAT_COPY, type AiChatCopy } from './ai-chat.ai-chat-copy'

  const props = withDefaults(
    defineProps<{
      /** Copy that replaces the English defaults, key by key. */
      labels?: Partial<AiChatCopy>
    }>(),
    { labels: () => ({}) }
  )

  const emit = defineEmits<{
    send: [event: MouseEvent, text: string]
  }>()

  const copy = computed<AiChatCopy>(() => ({ ...AI_CHAT_COPY, ...props.labels }))

  const spoken = ref('')

  function simulateSpeak(event: MouseEvent) {
    spoken.value = copy.value.sampleQuestion
    emit('send', event, spoken.value)
  }

  const VOICE_CLASS =
    'flex flex-wrap items-center justify-between gap-(--spacing-sm) rounded-(--shape-card) ' +
    'border border-(--border-default) bg-(--bg-surface) px-(--spacing-md) py-(--spacing-xs)'
</script>

<template>
  <div
    role="region"
    :aria-label="copy.liveVoice"
    data-testid="ai-chat-voice"
    :class="VOICE_CLASS"
  >
    <div class="flex min-w-0 items-center gap-(--spacing-sm)">
      <i
        class="az az-audio-lines shrink-0 text-(--text-default)"
        aria-hidden="true"
      />
      <StatusIndicator
        severity="info"
        :label="copy.listening"
        live
      />
      <span
        v-if="spoken"
        class="truncate text-body-xs text-(--text-muted)"
        >{{ spoken }}</span
      >
    </div>
    <Button
      :label="copy.trySampleQuestion"
      icon="az az-sparkles"
      variant="outline"
      size="small"
      @click="simulateSpeak"
    />
  </div>
</template>
