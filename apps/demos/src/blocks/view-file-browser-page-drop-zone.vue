<script setup lang="ts">
  import FileDropzone from '@aziontech/ui/file-dropzone'
  import { toast } from '@aziontech/ui/toast'
  import { computed } from 'vue'

  import { FILE_BROWSER_COPY, type FileBrowserCopy } from './view-file-browser.file-browser-copy'
  import { UPLOAD_LIMIT } from './view-file-browser.file-rows'

  export interface PageDropZoneProps {
    /** The overlay title, naming the folder the files go to. */
    title: string
    /** Copy that replaces the English defaults, key by key. */
    labels?: Partial<FileBrowserCopy>
  }

  const props = withDefaults(defineProps<PageDropZoneProps>(), {
    labels: () => ({})
  })

  const emit = defineEmits<{
    upload: [event: DragEvent, files: File[]]
  }>()

  const copy = computed<FileBrowserCopy>(() => ({ ...FILE_BROWSER_COPY, ...props.labels }))

  const onDrop = (event: DragEvent, files: File[]) => {
    const accepted = files.filter((file) => file.size <= UPLOAD_LIMIT)
    if (accepted.length) emit('upload', event, accepted)
    const [refused] = files.filter((file) => file.size > UPLOAD_LIMIT)
    if (refused) {
      toast.error(copy.value.tooLargeToast(refused.name), {
        description: copy.value.tooLargeToastDescription,
        position: 'top-end'
      })
    }
  }
</script>

<template>
  <FileDropzone
    variant="overlay"
    :title="title"
    :description="copy.uploadLimit"
    @drop="onDrop"
  />
</template>
