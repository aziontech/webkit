<script setup>
  import Button from '@aziontech/ui/button'
  import FileDropzone from '@aziontech/ui/file-dropzone'
  import FileTokenGroup from '@aziontech/ui/file-token-group'
  import { useFilePicker } from '@aziontech/ui/use-file-picker'
  import { ref } from 'vue'

  const LIMIT = 300 * 1024 * 1024
  const TOO_LARGE = 'This file is larger than 300 MB. Compress it and add it again.'
  const EMPTY = 'This file is empty.'

  const picker = useFilePicker({ multiple: true })
  const items = ref([
    { file: { name: 'logo.svg', size: 4210, type: 'image/svg+xml' } },
    { file: { name: 'index.html', size: 18432, type: 'text/html' } },
    { file: { name: 'site-backup.tar', size: 412_000_000 }, error: TOO_LARGE },
    { file: { name: 'notes.txt', size: 0, type: 'text/plain' }, warning: EMPTY }
  ])

  const toItem = (file) => ({
    file,
    error: file.size > LIMIT ? TOO_LARGE : undefined,
    warning: file.size === 0 ? EMPTY : undefined
  })

  const add = (files) => {
    items.value = [...items.value, ...Array.from(files).map(toItem)]
  }

  const browse = async () => add(await picker.open())

  const remove = (index) => {
    items.value = items.value.filter((_, position) => position !== index)
  }
</script>

<template>
  <div class="flex w-full max-w-(--container-md) flex-col gap-(--spacing-sm)">
    <FileDropzone
      description="Up to 300 MB per file."
      @drop="(event, files) => add(files)"
    >
      <Button
        label="Browse files"
        variant="secondary"
        size="medium"
        @click="browse"
      />
    </FileDropzone>
    <FileTokenGroup
      :items="items"
      @remove="(_event, { index }) => remove(index)"
    />
  </div>
</template>
