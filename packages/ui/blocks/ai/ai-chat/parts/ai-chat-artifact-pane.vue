<script setup lang="ts">
  import DrawerContent from '@aziontech/ui/drawer-content'
  import Drawer from '@aziontech/ui/drawer-root'
  import DrawerTitle from '@aziontech/ui/drawer-title'
  import ResizableHandle from '@aziontech/ui/resizable-handle'
  import ResizablePane from '@aziontech/ui/resizable-pane'
  import { nextTick, ref, watch } from 'vue'

  import { useWideScreen } from '../composables/use-wide-screen'
  import AiChatArtifact from './ai-chat-artifact.vue'

  export interface AiChatArtifactPaneProps {
    /** The artifact file name, the canvas title. */
    title: string
    /** The code of each version of the artifact, oldest first. */
    versions: string[]
  }

  const props = defineProps<AiChatArtifactPaneProps>()

  const version = ref(props.versions.length - 1)
  const paneOpen = ref(true)
  const drawerOpen = ref(false)
  const width = ref(440)
  const paneCanvasEl = ref<InstanceType<typeof AiChatArtifact> | null>(null)
  const drawerCanvasEl = ref<InstanceType<typeof AiChatArtifact> | null>(null)

  const narrow = useWideScreen('(max-width: 767px)')
  watch(narrow, (isNarrow) => {
    if (!isNarrow) drawerOpen.value = false
  })

  let lastOpener: HTMLElement | null = null
  const open = async (event: Event, next: number) => {
    version.value = next
    lastOpener = (event.currentTarget ??
      globalThis.document?.activeElement ??
      null) as HTMLElement | null
    if (narrow.value) {
      drawerOpen.value = true
      await nextTick()
      drawerCanvasEl.value?.focus()
      return
    }
    paneOpen.value = true
    await nextTick()
    paneCanvasEl.value?.focus()
  }
  const onClose = async () => {
    paneOpen.value = false
    drawerOpen.value = false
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
  <template v-if="paneOpen && !narrow">
    <ResizableHandle aria-label="Resize the artifact" />
    <ResizablePane
      v-model:basis="width"
      :min="320"
      :max="880"
      aria-label="Artifact"
    >
      <AiChatArtifact
        ref="paneCanvasEl"
        v-model:version="version"
        :title="title"
        :versions="versions"
        :downloadable="true"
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
        <DrawerTitle>Artifact</DrawerTitle>
      </div>
      <AiChatArtifact
        ref="drawerCanvasEl"
        v-model:version="version"
        :title="title"
        :versions="versions"
        :downloadable="false"
        @close="onClose"
      />
    </DrawerContent>
  </Drawer>
</template>
