<script setup>
  import Button from '@aziontech/ui/button'
  import FileDropzone from '@aziontech/ui/file-dropzone'
  import { useFilePicker } from '@aziontech/ui/use-file-picker'
  import { ref } from 'vue'

  const picker = useFilePicker({ multiple: true })
  const picked = ref([])

  const add = (files) => {
    picked.value = [...picked.value, ...files.map((file) => file.name)]
  }
  const browse = async () => add(await picker.open())
</script>

<template>
  <div class="flex w-full max-w-(--container-md) flex-col gap-(--spacing-md)">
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
    <p class="text-body-sm text-(--text-muted)">
      Files: {{ picked.length ? picked.join(', ') : 'none yet' }}
    </p>
  </div>
</template>
