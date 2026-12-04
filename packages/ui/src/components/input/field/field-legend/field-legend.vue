<script setup lang="ts">
  import { computed, inject, onBeforeUnmount, useAttrs, useId } from 'vue'

  import { FieldSetInjectionKey } from '../injection-key'

  defineOptions({
    name: 'FieldLegend',
    inheritAttrs: false
  })

  export type FieldLegendType = 'legend' | 'label'

  export interface FieldLegendProps {
    /** Visual weight: `legend` titles a section, `label` matches a FieldLabel for a group of choices. */
    type?: FieldLegendType
  }
  withDefaults(defineProps<FieldLegendProps>(), {
    type: 'legend'
  })

  defineSlots<{
    default(): unknown
  }>()

  const attrs = useAttrs()

  const testId = computed(() => (attrs['data-testid'] as string | undefined) ?? 'field-legend')
  const id = (attrs['id'] as string | undefined) ?? `field-legend-${useId()}`
  const fieldSet = inject(FieldSetInjectionKey, null)
  if (fieldSet) onBeforeUnmount(fieldSet.register('legend', id))
</script>

<template>
  <legend
    v-bind="$attrs"
    :id="id"
    data-slot="field-legend"
    :data-type="type"
    :data-testid="testId"
    class="mb-(--spacing-2xs) p-0 text-(--text-default) data-[type=legend]:text-label-md data-[type=label]:text-label-sm"
  >
    <slot />
  </legend>
</template>
