<script setup lang="ts">
  import ArtifactCanvas from '@aziontech/ui/artifact-canvas'
  import CodeBlock from '@aziontech/ui/code-block'
  import { computed, ref } from 'vue'

  import { AI_CHAT_COPY, type AiChatCopy } from './ai-chat.ai-chat-copy'

  const props = withDefaults(
    defineProps<{
      title: string
      versions: string[]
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
  const code = computed(() => props.versions[version.value] ?? '')
  const lines = computed(() => code.value.split('\n').length)

  defineExpose({ focus: () => canvasEl.value?.focus() })
</script>

<template>
  <ArtifactCanvas
    ref="canvasEl"
    v-model:version="version"
    :title="title"
    :meta="copy.artifactMeta(lines)"
    type="code"
    :versions="versions.length"
    :copy-value="code"
    :download-href="
      downloadable ? `data:application/sql;charset=utf-8,${encodeURIComponent(code)}` : ''
    "
    @close="emit('close')"
  >
    <CodeBlock
      :tabs="[{ label: 'SQL', value: 'sql', code, language: 'sql' }]"
      :copyable="false"
      :bordered="false"
    />
  </ArtifactCanvas>
</template>
