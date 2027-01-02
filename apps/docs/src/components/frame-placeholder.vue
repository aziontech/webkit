<script setup lang="ts">
  import Spinner from '@aziontech/ui/spinner'
</script>

<template>
  <div
    class="flex min-h-48 w-full items-center justify-center text-(--text-muted)"
    data-frame-placeholder
  >
    <Spinner
      aria-label="Loading the preview"
      class="size-5"
    />
  </div>
</template>
