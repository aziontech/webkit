<script setup lang="ts">
  import GenerativeView from '@aziontech/ui/generative-view'
  import type { ToolCallStatus } from '@aziontech/ui/tool-call'
  import type { AiChatToolCallPart } from '@aziontech/ui/utils/ai-chat'
  import type { GenerativeAction, GenerativeTree } from '@aziontech/ui/utils/generative'
  import { parsePartialJSON } from '@tanstack/ai-vue'
  import { computed } from 'vue'

  const props = defineProps<{ call: AiChatToolCallPart; status: ToolCallStatus }>()

  const emit = defineEmits<{
    action: [event: MouseEvent | KeyboardEvent, action: GenerativeAction]
  }>()

  const streaming = computed(() => props.status === 'streaming')

  const tree = computed<GenerativeTree>(() => {
    const input: unknown = props.call.input ?? parsePartialJSON(props.call.arguments)
    const value =
      input && typeof input === 'object' ? (input as { tree?: unknown }).tree : undefined
    return Array.isArray(value) ? (value as GenerativeTree) : []
  })
</script>

<template>
  <GenerativeView
    v-if="tree.length || streaming"
    :tree="tree"
    :streaming="streaming"
    @action="(event, action) => emit('action', event, action)"
  />
</template>
