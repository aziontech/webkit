<script setup lang="ts">
  import GenerativeView from '@aziontech/ui/generative-view'
  import type { AiChatMessage } from '@aziontech/ui/utils/ai-chat'
  import type { GenerativeAction, GenerativeTree } from '@aziontech/ui/utils/generative'
  import { ref } from 'vue'

  import AiChatDrawer from '../ai-chat-drawer.vue'
  import { sampleGenerativeMessages, sampleGenerativeTools } from '../sample'

  const messages = ref<AiChatMessage[]>(sampleGenerativeMessages)

  const allowed = new Set(['rollback_workload'])

  const treeIn = (value: unknown): GenerativeTree => {
    const tree = value && typeof value === 'object' ? (value as { tree?: unknown }).tree : undefined
    return Array.isArray(tree) ? (tree as GenerativeTree) : []
  }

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
</script>

<template>
  <AiChatDrawer
    :messages="messages"
    :tools="sampleGenerativeTools"
  >
    <template #tool="{ call, status }">
      <GenerativeView
        v-if="call.name === 'render_ui'"
        :tree="treeIn(call.input)"
        :streaming="status === 'streaming'"
        aria-label="storefront errors"
        @action="onAction"
      />
    </template>
    <template #structured="{ part, data }">
      <GenerativeView
        v-if="treeIn(data).length"
        :tree="treeIn(data)"
        :streaming="part.status === 'streaming'"
        aria-label="Answer about storefront"
      />
    </template>
  </AiChatDrawer>
</template>
