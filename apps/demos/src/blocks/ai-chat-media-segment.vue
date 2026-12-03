<script setup lang="ts">
  import Alert from '@aziontech/ui/alert'
  import AudioPlayer from '@aziontech/ui/audio-player'
  import Button from '@aziontech/ui/button'
  import CodeBlock from '@aziontech/ui/code-block'
  import FilePreview from '@aziontech/ui/file-preview'
  import ImageGallery from '@aziontech/ui/image-gallery'
  import StreamingResponse from '@aziontech/ui/streaming-response'
  import SubagentCard from '@aziontech/ui/subagent-card'
  import {
    type AiChatSegment,
    type AiChatStructuredOutputPart,
    documentNameOf,
    json,
    stopSubagent,
    structuredOf,
    subagentStatusOf,
    subagentTextOf
  } from '@aziontech/ui/utils/ai-chat'
  import VideoPlayer from '@aziontech/ui/video-player'
  import { computed, ref, useSlots } from 'vue'

  import { hasContent } from './ai-chat.ai-chat-slot'

  const props = withDefaults(defineProps<{ segment: AiChatSegment; trusted?: boolean }>(), {
    trusted: false
  })

  defineSlots<{
    /** Your own view of a structured answer, in place of its JSON. */
    structured?(props: { part: AiChatStructuredOutputPart; data: unknown }): unknown
  }>()

  const slots = useSlots()

  const loaded = ref(false)

  const remoteUrls = computed(() => {
    const segment = props.segment
    if (segment.type === 'gallery') return segment.images.map((image) => image.src ?? '')
    if (segment.type === 'audio' || segment.type === 'video') return [segment.src]
    if (segment.type === 'document' && segment.part.source.type === 'url')
      return [segment.part.source.value]
    return []
  })

  const remoteOrigin = computed(() => {
    const url = remoteUrls.value.find((value) => /^https?:\/\//i.test(value))
    if (!url) return ''
    try {
      return new URL(url).host
    } catch {
      return url
    }
  })

  const held = computed(() => !props.trusted && !loaded.value && remoteOrigin.value !== '')

  const dataOf = (part: AiChatStructuredOutputPart): unknown =>
    part.status === 'complete' ? part.data : part.partial

  const mediaWord = computed(() => {
    const type = props.segment.type
    if (type === 'gallery') return 'image'
    if (type === 'document') return 'document'
    return type
  })
</script>

<template>
  <div
    v-if="held"
    class="flex flex-wrap items-center gap-(--spacing-xs) rounded-(--shape-card) border border-dashed border-(--border-default) p-(--spacing-sm)"
    data-testid="ai-chat-media-segment__held"
  >
    <i
      class="az az-shield text-(--text-muted)"
      aria-hidden="true"
    />
    <span class="min-w-0 flex-1 text-body-sm text-(--text-muted)">
      This {{ mediaWord }} loads from
      <bdi
        dir="ltr"
        class="text-(--text-default)"
        >{{ remoteOrigin }}</bdi
      >
    </span>
    <Button
      :label="`Load ${mediaWord}`"
      variant="outline"
      size="small"
      data-testid="ai-chat-media-segment__load"
      @click="loaded = true"
    />
  </div>
  <ImageGallery
    v-else-if="segment.type === 'gallery'"
    :items="segment.images"
  />
  <AudioPlayer
    v-else-if="segment.type === 'audio'"
    :src="segment.src"
  />
  <VideoPlayer
    v-else-if="segment.type === 'video'"
    :src="segment.src"
    :mime-type="segment.mimeType"
  />
  <FilePreview
    v-else-if="segment.type === 'document'"
    :file-name="documentNameOf(segment.part)"
    :mime-type="segment.part.source.mimeType"
    :src="segment.part.source.type === 'url' ? segment.part.source.value : ''"
    :base64="segment.part.source.type === 'data' ? segment.part.source.value : ''"
  />
  <SubagentCard
    v-else-if="segment.type === 'subagent'"
    :name="segment.part.subagent.name"
    :title="segment.part.subagent.description"
    :description="segment.part.subagent.error?.message"
    :status="subagentStatusOf(segment.part)"
    :stoppable="typeof segment.part.subagent.stop === 'function'"
    @stop="stopSubagent(segment.part)"
  >
    <StreamingResponse
      v-if="subagentTextOf(segment.part)"
      :content="subagentTextOf(segment.part)"
    />
    <template
      v-if="json(segment.part.subagent.input)"
      #input
    >
      <CodeBlock
        :code="json(segment.part.subagent.input)"
        language="json"
        :show-line-numbers="false"
      />
    </template>
  </SubagentCard>
  <template v-else-if="segment.type === 'structured'">
    <Alert
      v-if="segment.part.status === 'error'"
      severity="danger"
      size="small"
      title="The structured answer failed"
    >
      {{ segment.part.errorMessage || 'The answer did not match the expected format.' }}
    </Alert>
    <div
      v-else-if="
        slots.structured &&
        hasContent(slots.structured({ part: segment.part, data: dataOf(segment.part) }))
      "
      class="flex min-w-0 flex-col gap-(--spacing-sm)"
      :aria-busy="segment.part.status === 'streaming' || undefined"
      data-testid="ai-chat-media-segment__structured"
    >
      <slot
        name="structured"
        :part="segment.part"
        :data="dataOf(segment.part)"
      />
    </div>
    <CodeBlock
      v-else-if="structuredOf(segment.part)"
      :code="structuredOf(segment.part)"
      language="json"
      :show-line-numbers="false"
      :aria-busy="segment.part.status === 'streaming' || undefined"
    />
  </template>
</template>
