<script setup lang="ts">
  import { computed, useAttrs } from 'vue'

  defineOptions({ name: 'InputGroupAddon', inheritAttrs: false })

  defineSlots<{
    default(): unknown
  }>()

  const attrs = useAttrs()

  const testId = computed(() => {
    const id = attrs['data-testid']
    return typeof id === 'string' ? id : 'input-group-addon'
  })

  const ROOT_CLASS =
    'flex items-center self-stretch shrink-0 bg-(--bg-canvas) text-label-sm text-(color:--text-muted) px-(--spacing-md) ' +
    '[[data-size=small]_&]:px-(--spacing-sm) [[data-size=large]_&]:px-(--spacing-md) ' +
    '[[data-disabled]>&]:bg-transparent [[data-disabled]>&]:text-(--text-disabled)'
</script>

<template>
  <span
    data-slot="input-group-addon"
    dir="auto"
    v-bind="$attrs"
    :data-testid="testId"
    :class="ROOT_CLASS"
  >
    <slot />
  </span>
</template>
