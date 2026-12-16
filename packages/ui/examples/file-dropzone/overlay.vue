<script setup>
  import Button from '@aziontech/ui/button'
  import Card from '@aziontech/ui/card'
  import FileDropzone from '@aziontech/ui/file-dropzone'
  import FileTokenGroup from '@aziontech/ui/file-token-group'
  import { useFilePicker } from '@aziontech/ui/use-file-picker'
  import { ref } from 'vue'

  const picker = useFilePicker({ multiple: true })
  const items = ref([
    { file: { name: 'index.html', size: 18_432, type: 'text/html' } },
    { file: { name: 'styles.css', size: 52_100, type: 'text/css' } },
    { file: { name: 'logo.svg', size: 4_210, type: 'image/svg+xml' } }
  ])

  const add = (files) => {
    items.value = [...items.value, ...Array.from(files, (file) => ({ file }))]
  }
  const upload = async () => add(await picker.open())
  const remove = (index) => {
    items.value = items.value.filter((_, position) => position !== index)
  }
</script>

<template>
  <div class="relative w-full max-w-(--container-md)">
    <Card title="Site assets">
      <div class="flex flex-col items-start gap-(--spacing-md)">
        <p class="m-0 text-body-sm text-(--text-muted)">
          Drag files onto this card, or use Upload files.
        </p>
        <FileTokenGroup
          :items="items"
          aria-label="Site assets"
          @remove="(_event, { index }) => remove(index)"
        />
        <Button
          label="Upload files"
          icon="az az-upload"
          variant="secondary"
          size="medium"
          @click="upload"
        />
      </div>
    </Card>
    <FileDropzone
      variant="overlay"
      description="Up to 300 MB per file."
      @drop="(event, files) => add(files)"
    />
  </div>
</template>
