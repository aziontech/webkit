<script setup lang="ts">
  defineOptions({ name: 'AccordionItems' })

  defineSlots<{
    default(): unknown
  }>()
</script>

<template>
  <slot />
</template>
