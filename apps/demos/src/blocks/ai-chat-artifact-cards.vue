<script setup lang="ts">
  import ArtifactPreview from '@aziontech/ui/artifact-preview'
  import type { AiChatMessage } from '@aziontech/ui/utils/ai-chat'
  import { computed } from 'vue'

  import { type AiChatArtifact, artifactsOf } from './ai-chat.ai-chat-artifacts'
  import { AI_CHAT_COPY, type AiChatCopy } from './ai-chat.ai-chat-copy'

  export interface AiChatArtifactCardsProps {
    /** The documents of the conversation, in the order they were written. */
    artifacts: AiChatArtifact[]
    /** The message whose documents show. */
    turn: AiChatMessage
    /** Copy that replaces the English defaults, key by key. */
    labels?: Partial<AiChatCopy>
  }

  const props = withDefaults(defineProps<AiChatArtifactCardsProps>(), {
    labels: () => ({})
  })

  const emit = defineEmits<{
    open: [event: MouseEvent, key: string, version: number]
  }>()

  const copy = computed<AiChatCopy>(() => ({ ...AI_CHAT_COPY, ...props.labels }))
</script>

<template>
  <ArtifactPreview
    v-for="{ artifact, version } in artifactsOf(artifacts, turn)"
    :key="`${artifact.id}-${version}`"
    data-artifact-open
    :title="artifact.title"
    :description="copy.artifactVersion(version + 1)"
    :meta="artifact.format"
    :icon="artifact.type === 'document' ? 'az az-file' : 'az az-code'"
    openable
    @open="(event: MouseEvent) => emit('open', event, artifact.id, version)"
  />
</template>
