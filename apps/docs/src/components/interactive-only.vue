<script setup lang="ts">
  import { useInteractive } from '../composables/use-interactive'

  defineSlots<{
    /** The control, drawn by the browser and never written into the page's HTML. */
    default(): unknown
    /** What the HTML holds in its place: the same height, and the link when there is one. */
    placeholder(): unknown
  }>()

  const interactive = useInteractive()
</script>

<template>
  <slot v-if="interactive" />
  <slot
    v-else
    name="placeholder"
  />
</template>
