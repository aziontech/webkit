<script setup lang="ts">
  import DrawerContent from '@aziontech/ui/drawer-content'
  import Drawer from '@aziontech/ui/drawer-root'
  import DrawerTitle from '@aziontech/ui/drawer-title'
  import ResizableHandle from '@aziontech/ui/resizable-handle'
  import ResizablePane from '@aziontech/ui/resizable-pane'
  import { useMediaQuery } from '@aziontech/ui/use-media-query'
  import { computed, nextTick, onMounted, ref, watch } from 'vue'

  import type { AiChatArtifact } from './ai-chat.ai-chat-artifacts'
  import { AI_CHAT_COPY, type AiChatCopy } from './ai-chat.ai-chat-copy'
  import AiChatArtifactView from './ai-chat-parts-ai-chat-artifact.vue'

  export interface AiChatArtifactPaneProps {
    /** The documents of the conversation, in the order they were written. */
    artifacts: AiChatArtifact[]
    /** Copy that replaces the English defaults, key by key. */
    labels?: Partial<AiChatCopy>
  }

  const props = withDefaults(defineProps<AiChatArtifactPaneProps>(), {
    labels: () => ({})
  })

  const copy = computed<AiChatCopy>(() => ({ ...AI_CHAT_COPY, ...props.labels }))

  /** The open document, null while the panel is closed. */
  const artifactKey = defineModel<string | null>('artifactKey', { required: true })

  const current = computed(() => props.artifacts.find((item) => item.id === artifactKey.value))
  const version = ref(0)
  const drawerOpen = ref(false)
  const width = ref(440)
  const paneCanvasEl = ref<InstanceType<typeof AiChatArtifactView> | null>(null)
  const drawerCanvasEl = ref<InstanceType<typeof AiChatArtifactView> | null>(null)

  const narrow = useMediaQuery('(max-width: 1023px)')
  watch(narrow, (isNarrow) => {
    if (!isNarrow) drawerOpen.value = false
  })

  function openNewest(): void {
    const latest = props.artifacts.at(-1)
    if (!latest) artifactKey.value = null
    else if (!narrow.value) artifactKey.value = latest.id
  }
  onMounted(() => {
    if (!current.value) openNewest()
  })
  watch(
    () => props.artifacts.map((item) => `${item.id}:${item.versions.length}`).join(),
    openNewest
  )
  watch(
    () => [current.value?.id, current.value?.versions.length],
    () => {
      version.value = (current.value?.versions.length ?? 1) - 1
    },
    { immediate: true }
  )

  let lastOpener: HTMLElement | null = null
  const open = async (event: Event, key: string, next: number) => {
    const opener = event.currentTarget
    artifactKey.value = key
    await nextTick()
    version.value = next
    lastOpener = (opener ?? globalThis.document?.activeElement ?? null) as HTMLElement | null
    if (narrow.value) {
      drawerOpen.value = true
      await nextTick()
      drawerCanvasEl.value?.focus()
      return
    }
    await nextTick()
    paneCanvasEl.value?.focus()
  }
  const onClose = async () => {
    drawerOpen.value = false
    if (!narrow.value) artifactKey.value = null
    await nextTick()
    const opener =
      lastOpener?.isConnected && lastOpener.tagName === 'BUTTON'
        ? lastOpener
        : globalThis.document?.querySelector<HTMLElement>('[data-artifact-open] button')
    opener?.focus()
  }

  defineExpose({
    /** Shows one version of the artifact, in the pane or, on a narrow screen, in a drawer. */
    open
  })
</script>

<template>
  <template v-if="current && !narrow">
    <ResizableHandle :aria-label="copy.resizeArtifact" />
    <ResizablePane
      v-model:basis="width"
      :min="320"
      :max="880"
      :aria-label="copy.artifact"
    >
      <AiChatArtifactView
        ref="paneCanvasEl"
        v-model:version="version"
        :artifact="current"
        :downloadable="true"
        :labels="labels"
        @close="onClose"
      />
    </ResizablePane>
  </template>
  <Drawer
    v-if="narrow"
    v-model:open="drawerOpen"
    side="end"
    size="large"
  >
    <DrawerContent>
      <div class="sr-only">
        <DrawerTitle>{{ copy.artifact }}</DrawerTitle>
      </div>
      <AiChatArtifactView
        v-if="current"
        ref="drawerCanvasEl"
        v-model:version="version"
        :artifact="current"
        :downloadable="false"
        :labels="labels"
        @close="onClose"
      />
    </DrawerContent>
  </Drawer>
</template>
