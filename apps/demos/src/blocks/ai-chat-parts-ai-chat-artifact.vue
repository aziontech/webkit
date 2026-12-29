<script setup lang="ts">
  import ArtifactCanvas from '@aziontech/ui/artifact-canvas'
  import CodeBlock from '@aziontech/ui/code-block'
  import StreamingResponse from '@aziontech/ui/streaming-response'
  import { computed, ref } from 'vue'

  import type { AiChatArtifact } from './ai-chat.ai-chat-artifacts'
  import { AI_CHAT_COPY, type AiChatCopy } from './ai-chat.ai-chat-copy'

  const props = withDefaults(
    defineProps<{
      artifact: AiChatArtifact
      downloadable: boolean
      /** Copy that replaces the English defaults, key by key. */
      labels?: Partial<AiChatCopy>
    }>(),
    { labels: () => ({}) }
  )

  const emit = defineEmits<{ close: [] }>()

  const version = defineModel<number>('version', { required: true })

  const copy = computed<AiChatCopy>(() => ({ ...AI_CHAT_COPY, ...props.labels }))

  const canvasEl = ref<InstanceType<typeof ArtifactCanvas> | null>(null)
  const code = computed(() => props.artifact.versions[version.value]?.content ?? '')
  const lines = computed(() => code.value.split('\n').length)

  defineExpose({ focus: () => canvasEl.value?.focus() })
</script>

<template>
  <ArtifactCanvas
    ref="canvasEl"
    v-model:version="version"
    :title="artifact.title"
    :meta="copy.artifactMeta(artifact.format ?? '', lines)"
    :type="artifact.type ?? 'code'"
    :versions="artifact.versions.length"
    :streaming="artifact.streaming"
    :copy-value="code"
    :download-href="downloadable ? `data:text/plain;charset=utf-8,${encodeURIComponent(code)}` : ''"
    @close="emit('close')"
  >
    <div
      v-if="artifact.type === 'document'"
      class="p-(--spacing-md)"
    >
      <StreamingResponse :content="code" />
    </div>
    <CodeBlock
      v-else
      :tabs="[
        {
          label: artifact.format ?? artifact.title,
          value: artifact.id,
          code,
          language: artifact.language
        }
      ]"
      :copyable="false"
      :bordered="false"
    />
  </ArtifactCanvas>
</template>
