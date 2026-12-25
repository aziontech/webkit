<script setup lang="ts">
  import FilePreview from '@aziontech/ui/file-preview'
</script>

<template>
  <FilePreview
    class="max-w-(--container-md)"
    file-name="notes.txt"
    mime-type="text/plain"
    :bytes="0"
    content=""
  />
</template>
