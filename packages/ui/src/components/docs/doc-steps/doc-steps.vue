<script setup lang="ts">
  import { computed, provide, useAttrs } from 'vue'

  import { useItemRegistry } from '../../../composables/use-item-registry'
  import { type DocStepsHeadingLevel, DocStepsInjectionKey } from './injection-key'

  export type { DocStepsHeadingLevel } from './injection-key'

  defineOptions({ name: 'DocSteps', inheritAttrs: false })

  export interface DocStepsProps {
    /** Heading level of every step title, one below the section the steps sit in. */
    headingLevel?: DocStepsHeadingLevel
  }

  const props = withDefaults(defineProps<DocStepsProps>(), {
    headingLevel: 3
  })

  defineSlots<{
    /** The DocSteps.Step children, in the order they should be numbered. */
    default(): unknown
  }>()

  const attrs = useAttrs()

  provide(DocStepsInjectionKey, {
    ...useItemRegistry(),
    headingLevel: computed(() => props.headingLevel)
  })

  const testId = computed(() => (attrs['data-testid'] as string) ?? 'doc-steps')
</script>

<template>
  <ol
    v-bind="$attrs"
    data-doc-block
    :data-testid="testId"
    data-slot="doc-steps"
    class="m-0 flex w-full list-none! flex-col items-start p-0!"
  >
    <slot />
  </ol>
</template>
