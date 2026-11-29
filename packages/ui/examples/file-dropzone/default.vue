<script setup>
  import Button from '@aziontech/ui/button'
  import FileDropzone from '@aziontech/ui/file-dropzone'
  import { useFilePicker } from '@aziontech/ui/use-file-picker'

  const picker = useFilePicker({ multiple: true })
</script>

<template>
  <div class="w-full max-w-(--container-md)">
    <FileDropzone description="Up to 300 MB per file.">
      <Button
        label="Browse files"
        variant="secondary"
        size="medium"
        @click="picker.open()"
      />
    </FileDropzone>
  </div>
</template>
