<script setup lang="ts">
  import GenerativeView from '@aziontech/ui/generative-view'
  import type { AiChatMessage } from '@aziontech/ui/utils/ai-chat'
  import type { GenerativeAction, GenerativeTree } from '@aziontech/ui/utils/generative'
  import { ref } from 'vue'

  import AiChat from '../ai-chat.vue'
  import { sampleGenerativeMessages, sampleGenerativeTools } from '../sample'

  const messages = ref<AiChatMessage[]>(sampleGenerativeMessages)

  const allowedActions: Record<string, (args: Record<string, unknown>) => string | null> = {
    purge_cache: (args) => (args.workload === 'acme-store' ? 'Purge the cache of acme-store' : null)
  }

  function treeOf(value: unknown): GenerativeTree {
    const tree = (value as { tree?: unknown } | null | undefined)?.tree
    return Array.isArray(tree) ? (tree as GenerativeTree) : []
  }

  function inputOf(input: unknown, raw: string): unknown {
    if (input !== undefined) return input
    try {
      return JSON.parse(raw)
    } catch {
      return undefined
    }
  }

  function onAction(_event: MouseEvent | KeyboardEvent, action: GenerativeAction) {
    const prompt = allowedActions[action.name]?.(action.args ?? {})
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
    :messages="messages"
    :tools="sampleGenerativeTools"
  >
    <template #tool="{ call, status }">
      <GenerativeView
        v-if="call.name === 'render_ui'"
        :tree="treeOf(inputOf(call.input, call.arguments))"
        :streaming="status === 'streaming'"
        aria-label="Cache of acme-store"
        @action="onAction"
      />
    </template>
    <template #structured="{ part, data }">
      <GenerativeView
        v-if="treeOf(data).length"
        :tree="treeOf(data)"
        :streaming="part.status === 'streaming'"
        aria-label="WAF events this week"
        @action="onAction"
      />
    </template>
  </AiChat>
</template>
