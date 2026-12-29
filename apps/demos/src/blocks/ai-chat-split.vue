<script setup lang="ts">
  import ResizablePane from '@aziontech/ui/resizable-pane'
  import Resizable from '@aziontech/ui/resizable-root'
  import { computed, ref } from 'vue'

  import type { AiChatArtifact } from './ai-chat.ai-chat-artifacts'
  import { AI_CHAT_COPY, type AiChatCopy } from './ai-chat.ai-chat-copy'
  import AiChatArtifactPane from './ai-chat-artifact-pane.vue'

  export interface AiChatSplitProps {
    /** The documents of the conversation, in the order they were written. */
    artifacts?: AiChatArtifact[]
    /** Copy that replaces the English defaults, key by key. */
    labels?: Partial<AiChatCopy>
  }

  const props = withDefaults(defineProps<AiChatSplitProps>(), {
    artifacts: () => [],
    labels: () => ({})
  })

  /** The open document, null while the panel is closed. */
  const artifactKey = defineModel<string | null>('artifactKey', { default: null })

  const slots = defineSlots<{
    /** The conversation column. */
    default(): unknown
    /** Your own resizable handle and pane beside it, in place of the document panel. */
    canvas?(): unknown
  }>()

  const copy = computed<AiChatCopy>(() => ({ ...AI_CHAT_COPY, ...props.labels }))
  const isSplit = (): boolean => Boolean(slots.canvas) || artifactKey.value !== null
  const paneEl = ref<InstanceType<typeof AiChatArtifactPane> | null>(null)

  function open(event: Event, key: string, version: number): void {
    void paneEl.value?.open(event, key, version)
  }

  defineExpose({
    /** Shows one version of a document, in the pane or, on a narrow screen, in a drawer. */
    open
  })
</script>

<template>
  <Resizable
    :aria-label="isSplit() ? copy.conversationAndArtifact : undefined"
    class="min-h-0 min-w-0 flex-1"
  >
    <ResizablePane :min="isSplit() ? 320 : undefined">
      <div class="relative flex min-h-0 min-w-0 flex-1 flex-col">
        <slot />
      </div>
    </ResizablePane>
    <slot name="canvas">
      <AiChatArtifactPane
        v-if="artifacts.length"
        ref="paneEl"
        v-model:artifact-key="artifactKey"
        :artifacts="artifacts"
        :labels="labels"
      />
    </slot>
  </Resizable>
</template>
