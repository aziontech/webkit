<script setup lang="ts">
  defineOptions({ name: 'OverlayBackdrop' })

  const BACKDROP_CLASS =
    'fixed inset-0 z-1000 bg-(--bg-backdrop) ' +
    'data-[state=open]:animate-fade-in data-[state=closed]:animate-fade-out data-[state=closed]:opacity-0 ' +
    'motion-reduce:animate-none'
</script>

<template>
  <div
    :class="BACKDROP_CLASS"
    aria-hidden="true"
  />
</template>
