<script setup lang="ts">
  import FileDropzone from '@aziontech/ui/file-dropzone'
  import { toast } from '@aziontech/ui/toast'

  import { UPLOAD_LIMIT } from './view-file-browser.file-rows'

  export interface PageDropZoneProps {
    /** The overlay title, naming the folder the files go to. */
    title: string
  }

  defineProps<PageDropZoneProps>()

  const emit = defineEmits<{
    upload: [event: DragEvent, files: File[]]
  }>()

  const onDrop = (event: DragEvent, files: File[]) => {
    const accepted = files.filter((file) => file.size <= UPLOAD_LIMIT)
    if (accepted.length) emit('upload', event, accepted)
    const refused = files.filter((file) => file.size > UPLOAD_LIMIT)
    if (refused.length) {
      toast.error(`${refused[0].name} is larger than 300 MB.`, {
        description: 'Files over the limit per file were left out of the upload.',
        position: 'top-end'
      })
    }
  }
</script>

<template>
  <FileDropzone
    variant="overlay"
    :title="title"
    description="Up to 300 MB per file."
    @drop="onDrop"
  />
</template>
