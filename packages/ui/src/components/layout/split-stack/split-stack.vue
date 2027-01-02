<script setup lang="ts">
  import type { VNode, VNodeArrayChildren } from 'vue'
  import { computed, provide, useAttrs } from 'vue'

  import { renderedNodes } from '../../../utils/rendered-content'
  import RegistrationFrame from '../registration-frame/registration-frame.vue'
  import { SplitStackInjectionKey } from './injection-key'

  defineOptions({
    name: 'SplitStack',
    inheritAttrs: false
  })

  export interface SplitStackProps {
    /** Pin each band under the site header from `lg` up, a step lower than the band before it, so the run piles up as the page scrolls. */
    sticky?: boolean
    /** Drop the first band's top rule, for a stack sitting directly under an element that already draws one. */
    flush?: boolean
  }

  withDefaults(defineProps<SplitStackProps>(), {
    sticky: false,
    flush: false
  })

  const slots = defineSlots<{
    /** The bands. Each direct child — including every child a `v-for` renders — is wrapped in its own frame and becomes one band; comment nodes are skipped. */
    default?(): unknown
  }>()

  provide(SplitStackInjectionKey, { framesCells: true })

  const attrs = useAttrs()

  const testId = computed(() => (attrs['data-testid'] as string | undefined) ?? 'split-stack')

  function bands(): VNode[] {
    return renderedNodes((slots.default?.() ?? []) as VNodeArrayChildren)
  }
</script>

<template>
  <div
    data-slot="split-stack"
    v-bind="$attrs"
    :data-testid="testId"
    :data-sticky="sticky || null"
    :data-flush="flush || null"
    class="group/stack"
  >
    <RegistrationFrame
      v-for="(band, index) in bands()"
      :key="band.key ?? index"
      borders="y"
      marks="none"
      :flush="flush && index === 0"
      :data-testid="`${testId}__band`"
      :style="{ '--split-stack-index': index }"
      class="not-first:-mt-px group-data-[sticky]/stack:lg:sticky group-data-[sticky]/stack:lg:top-[calc(var(--layout-header-height)+var(--split-stack-index)*var(--spacing-md))]"
    >
      <component :is="band" />
    </RegistrationFrame>
  </div>
</template>
