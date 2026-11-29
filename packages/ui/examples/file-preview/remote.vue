<script setup lang="ts">
  import FilePreview from '@aziontech/ui/file-preview'
</script>

<template>
  <FilePreview
    class="max-w-(--container-md)"
    file-name="architecture.png"
    mime-type="image/png"
    :bytes="48210"
    src="https://media.example.com/architecture.png"
    defer-remote
  />
</template>
