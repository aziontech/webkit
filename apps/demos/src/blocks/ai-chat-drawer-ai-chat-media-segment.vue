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
    type AiChatStructuredView,
    documentNameOf,
    json,
    stopSubagent,
    structuredOf,
    subagentStatusOf,
    subagentTextOf
  } from '@aziontech/ui/utils/ai-chat'
  import VideoPlayer from '@aziontech/ui/video-player'
  import { computed, ref } from 'vue'

  import { CHAT_DRAWER_COPY, type ChatDrawerCopy } from './ai-chat-drawer.chat-drawer-copy'

  const props = withDefaults(
    defineProps<{
      segment: AiChatSegment
      trusted?: boolean
      /** Copy that replaces the English defaults, key by key. */
      labels?: Partial<ChatDrawerCopy>
    }>(),
    { trusted: false, labels: () => ({}) }
  )

  defineSlots<{
    /** Your own view of a structured answer, in place of its JSON. */
    structured?(props: AiChatStructuredView): unknown
  }>()

  const loaded = ref(false)

  const copy = computed<ChatDrawerCopy>(() => ({ ...CHAT_DRAWER_COPY, ...props.labels }))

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
    if (type === 'gallery') return copy.value.mediaImage
    if (type === 'document') return copy.value.mediaDocument
    if (type === 'audio') return copy.value.mediaAudio
    if (type === 'video') return copy.value.mediaVideo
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
      {{ copy.mediaLoadsFrom(mediaWord) }}
      <bdi
        dir="ltr"
        class="text-(--text-default)"
        >{{ remoteOrigin }}</bdi
      >
    </span>
    <Button
      :label="copy.loadMedia(mediaWord)"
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
      :title="copy.structuredFailed"
    >
      {{ segment.part.errorMessage || copy.structuredMismatch }}
    </Alert>
    <slot
      v-else
      name="structured"
      :part="segment.part"
      :data="dataOf(segment.part)"
    >
      <CodeBlock
        v-if="structuredOf(segment.part)"
        :code="structuredOf(segment.part)"
        language="json"
        :show-line-numbers="false"
        :aria-busy="segment.part.status === 'streaming' || undefined"
      />
    </slot>
  </template>
</template>
