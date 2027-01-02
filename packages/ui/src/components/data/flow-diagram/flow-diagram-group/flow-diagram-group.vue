<script setup lang="ts">
  import { computed, useAttrs } from 'vue'

  import { attrsWithoutClass } from '../../../overlay/parts/attrs-without-class'

  defineOptions({
    name: 'FlowDiagramGroup',
    inheritAttrs: false
  })

  export interface FlowDiagramGroupProps {
    /** Name of the column for assistive technology, e.g. `Storage`. */
    label?: string
  }

  withDefaults(defineProps<FlowDiagramGroupProps>(), {
    label: ''
  })

  defineSlots<{
    /** The nodes that sit side by side in one step. */
    default(): unknown
  }>()

  const attrs = useAttrs()
  const passthroughAttrs = computed(() => attrsWithoutClass(attrs))

  const testId = computed<string>(
    () => (attrs['data-testid'] as string | undefined) ?? 'flow-diagram-group'
  )
</script>

<template>
  <li
    v-bind="passthroughAttrs"
    data-slot="flow-diagram-group"
    :data-testid="testId"
    class="flex flex-col"
    :class="attrs.class"
  >
    <span
      v-if="label"
      class="sr-only"
      >{{ label }}</span
    >
    <ul
      :data-testid="`${testId}__list`"
      class="flex w-full flex-col items-stretch gap-(--spacing-md)"
    >
      <slot />
    </ul>
  </li>
</template>
