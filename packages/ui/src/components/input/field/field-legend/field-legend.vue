<script setup lang="ts">
  import { computed, defineAsyncComponent, h, inject, onBeforeUnmount, useAttrs, useId } from 'vue'

  import { FieldSetInjectionKey } from '../injection-key'

  defineOptions({
    name: 'FieldLegend',
    inheritAttrs: false
  })

  export type FieldLegendType = 'legend' | 'label'

  export interface FieldLegendProps {
    /** Visual weight: `legend` titles a section, `label` matches a FieldLabel for a group of choices. */
    type?: FieldLegendType
    /** Short explanation appended as a Hint glyph that opens it on click. Empty renders no glyph. */
    hint?: string
  }
  withDefaults(defineProps<FieldLegendProps>(), {
    type: 'legend',
    hint: ''
  })

  defineSlots<{
    default(): unknown
  }>()

  const Hint = defineAsyncComponent({
    loader: () => import('../../hint/hint.vue'),
    loadingComponent: () =>
      h('span', { 'aria-hidden': 'true', class: 'inline-flex size-5 shrink-0' }),
    delay: 0
  })

  const attrs = useAttrs()

  const testId = computed(() => {
    const id = attrs['data-testid']
    return typeof id === 'string' ? id : 'field-legend'
  })
  const id = typeof attrs['id'] === 'string' ? attrs['id'] : `field-legend-${useId()}`
  const fieldSet = inject(FieldSetInjectionKey, null)
  if (fieldSet) onBeforeUnmount(fieldSet.register('legend', id))
</script>

<template>
  <legend
    v-bind="$attrs"
    :id="hint ? undefined : id"
    data-slot="field-legend"
    :data-type="type"
    :data-testid="testId"
    class="mb-(--spacing-2xs) p-0 text-(--text-default) data-[type=legend]:text-label-md data-[type=label]:text-label-sm"
  >
    <span
      v-if="hint"
      class="inline-flex items-center gap-(--spacing-2xs)"
    >
      <span
        :id="id"
        data-slot="field-legend-text"
        :data-testid="`${testId}__text`"
        ><slot
      /></span>
      <Hint
        :content="hint"
        :data-testid="`${testId}__hint`"
      />
    </span>
    <slot v-else />
  </legend>
</template>
