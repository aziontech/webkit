<script setup lang="ts">
  import ArtifactPreview from '@aziontech/ui/artifact-preview'
  import type { AiChatMessage } from '@aziontech/ui/utils/ai-chat'
  import { ref } from 'vue'

  import AiChat from '../ai-chat.vue'
  import AiChatArtifactPane from '../parts/ai-chat-artifact-pane.vue'
  import {
    sampleArtifactFollowUps,
    sampleArtifactThread,
    sampleArtifactVersions,
    sampleChatProps
  } from '../sample'

  const ARTIFACT = 'top-orders.sql'

  const paneEl = ref<InstanceType<typeof AiChatArtifactPane> | null>(null)

  const versionOf = (turn: AiChatMessage) =>
    sampleArtifactThread.find((item) => item.id === turn.id)?.version

  const onOpen = (event: Event, turn: AiChatMessage) =>
    paneEl.value?.open(event, versionOf(turn) ?? 0)
</script>

<template>
  <AiChat
    v-bind="sampleChatProps"
    :messages="sampleArtifactThread"
    :follow-ups="sampleArtifactFollowUps"
  >
    <template #turn-end="{ turn }">
      <ArtifactPreview
        v-if="versionOf(turn) !== undefined"
        data-artifact-open
        :title="ARTIFACT"
        :description="`Version ${(versionOf(turn) ?? 0) + 1}`"
        meta="SQL"
        icon="az az-code"
        openable
        @open="onOpen($event, turn)"
      />
    </template>
    <template #canvas>
      <AiChatArtifactPane
        ref="paneEl"
        :title="ARTIFACT"
        :versions="sampleArtifactVersions"
      />
    </template>
  </AiChat>
</template>
