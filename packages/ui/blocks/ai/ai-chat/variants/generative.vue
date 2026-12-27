<script setup lang="ts">
  import GenerativeView from '@aziontech/ui/generative-view'
  import type { AiChatMessage } from '@aziontech/ui/utils/ai-chat'
  import { type GenerativeAction, generativeTreeOf } from '@aziontech/ui/utils/generative'
  import { ref } from 'vue'

  import AiChat from '../ai-chat.vue'
  import {
    sampleChatProps,
    sampleGenerativeActions,
    sampleGenerativeMessages,
    sampleGenerativeTools
  } from '../sample'

  const messages = ref<AiChatMessage[]>(sampleGenerativeMessages)

  function onAction(_event: MouseEvent | KeyboardEvent, action: GenerativeAction) {
    const check = Object.hasOwn(sampleGenerativeActions, action.name)
      ? sampleGenerativeActions[action.name]
      : undefined
    const prompt = check?.(action.args ?? {})
    if (!prompt) return
    messages.value = [
      ...messages.value,
      {
        id: `action-${messages.value.length}`,
        role: 'user',
        parts: [{ type: 'text', content: prompt }],
        createdAt: new Date('2026-11-19T11:06:00')
      }
    ]
  }
</script>

<template>
  <AiChat
    v-bind="sampleChatProps"
    :messages="messages"
    :tools="sampleGenerativeTools"
  >
    <template #tool="{ call, status }">
      <GenerativeView
        v-if="call.name === 'render_ui'"
        :tree="generativeTreeOf(call.input, call.arguments)"
        :streaming="status === 'streaming'"
        aria-label="Cache of acme-store"
        @action="onAction"
      />
    </template>
    <template #structured="{ part, data }">
      <GenerativeView
        v-if="generativeTreeOf(data).length"
        :tree="generativeTreeOf(data)"
        :streaming="part.status === 'streaming'"
        aria-label="WAF events this week"
        @action="onAction"
      />
    </template>
  </AiChat>
</template>
