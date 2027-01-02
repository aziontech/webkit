<script setup lang="ts">
  import GenerativeView from '@aziontech/ui/generative-view'
  import type { AiChatMessage } from '@aziontech/ui/utils/ai-chat'
  import { type GenerativeAction, generativeTreeOf } from '@aziontech/ui/utils/generative'
  import { ref, useTemplateRef } from 'vue'

  import AiChatDrawer from '../ai-chat-drawer.vue'
  import SampleConsole from '../parts/sample-console.vue'
  import { sampleDrawerProps, sampleGenerativeMessages, sampleGenerativeTools } from '../sample'

  const messages = ref<AiChatMessage[]>(sampleGenerativeMessages)

  const allowed = new Set(['rollback_workload'])

  function onAction(_event: MouseEvent | KeyboardEvent, action: GenerativeAction) {
    if (!allowed.has(action.name)) return
    const { workload, build } = action.args ?? {}
    if (workload !== 'storefront' || typeof build !== 'string') return
    messages.value = [
      ...messages.value,
      {
        id: `action-${messages.value.length}`,
        role: 'user',
        parts: [{ type: 'text', content: `Roll back storefront to ${build}` }],
        createdAt: new Date('2026-11-19T14:14:00')
      }
    ]
  }

  const chat = useTemplateRef('chat')
</script>

<template>
  <SampleConsole :chat="chat">
    <AiChatDrawer
      ref="chat"
      v-bind="sampleDrawerProps"
      :messages="messages"
      :tools="sampleGenerativeTools"
    >
      <template #tool="{ call, status }">
        <GenerativeView
          v-if="call.name === 'render_ui'"
          :tree="generativeTreeOf(call.input, call.arguments)"
          :streaming="status === 'streaming'"
          aria-label="storefront errors"
          @action="onAction"
        />
      </template>
      <template #structured="{ part, data }">
        <GenerativeView
          v-if="generativeTreeOf(data).length"
          :tree="generativeTreeOf(data)"
          :streaming="part.status === 'streaming'"
          aria-label="Answer about storefront"
        />
      </template>
    </AiChatDrawer>
  </SampleConsole>
</template>
