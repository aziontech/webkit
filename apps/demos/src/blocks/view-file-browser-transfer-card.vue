<script setup lang="ts">
  import Button from '@aziontech/ui/button'
  import UploadProgress from '@aziontech/ui/upload-progress'
  import { computed, ref } from 'vue'

  import { FILE_BROWSER_COPY, type FileBrowserCopy } from './view-file-browser.file-browser-copy'
  import type { FileBrowserTransfer, FileBrowserTransferOperation } from './view-file-browser.vue'

  const props = withDefaults(
    defineProps<{
      transferItems: FileBrowserTransfer[]
      transferOperation: FileBrowserTransferOperation
      /** Copy that replaces the English defaults, key by key. */
      labels?: Partial<FileBrowserCopy>
    }>(),
    { labels: () => ({}) }
  )

  const emit = defineEmits<{
    cancel: [event: MouseEvent, id?: string]
    retry: [event: MouseEvent, id?: string]
    close: [event: MouseEvent]
    'open-folder': [event: MouseEvent, target: string]
  }>()

  const copy = computed<FileBrowserCopy>(() => ({ ...FILE_BROWSER_COPY, ...props.labels }))

  const transferExpanded = ref(true)
  const lastTarget = computed(
    () => props.transferItems.find((item) => item.status === 'success')?.target ?? ''
  )
</script>

<template>
  <UploadProgress
    v-model:open="transferExpanded"
    :items="transferItems"
    :operation="transferOperation"
    :cancelable="transferOperation === 'upload'"
    @cancel="(event, id) => emit('cancel', event, id)"
    @retry="(event, id) => emit('retry', event, id)"
    @close="(event) => emit('close', event)"
  >
    <template
      v-if="transferOperation === 'upload'"
      #actions
    >
      <Button
        v-if="transferItems.some((item) => item.status === 'success')"
        :label="copy.openFolder"
        variant="secondary"
        size="small"
        @click="(event: MouseEvent) => emit('open-folder', event, lastTarget)"
      />
    </template>
  </UploadProgress>
</template>
