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
  const props = withDefaults(defineProps<FieldLegendProps>(), {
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
  const collapsible = computed(() => fieldSet?.collapsible.value ?? false)
  const open = computed(() => fieldSet?.open.value ?? true)
  const ownsId = computed(() => !props.hint && !collapsible.value)

  const CHEVRON_CLASS =
    'az az-chevron-right text-body-xs text-(--text-muted) transition-[rotate,color] duration-fast-02 ease-productive-entrance ' +
    'group-hover:text-(--text-default) data-[state=open]:rotate-90 rtl:data-[state=open]:-rotate-90 ' +
    'motion-reduce:transition-none'

  const ROOT_CLASS =
    'mb-(--spacing-2xs) p-0 text-(--text-default) data-[type=legend]:text-label-md data-[type=label]:text-label-sm ' +
    'data-[type=legend]:[&:not(:has(+[data-slot=field-description]))]:mb-(--spacing-md)'
</script>

<template>
  <legend
    v-bind="$attrs"
    :id="ownsId ? id : undefined"
    data-slot="field-legend"
    :data-type="type"
    :data-testid="testId"
    :class="ROOT_CLASS"
  >
    <span
      v-if="hint || collapsible"
      class="inline-flex items-center gap-(--spacing-2xs)"
    >
      <button
        v-if="collapsible"
        type="button"
        :aria-expanded="open ? 'true' : 'false'"
        :aria-controls="fieldSet?.panelId"
        :aria-describedby="fieldSet?.describedBy.value"
        :data-state="open ? 'open' : 'closed'"
        :data-testid="`${testId}__trigger`"
        class="group relative inline-flex min-h-6 cursor-pointer items-center gap-(--spacing-2xs) rounded-(--shape-control) text-start focus-ring"
        @click="fieldSet?.toggle()"
      >
        <span
          class="flex size-4 shrink-0 items-center justify-center"
          aria-hidden="true"
        >
          <i
            :data-state="open ? 'open' : 'closed'"
            :data-testid="`${testId}__chevron`"
            :class="CHEVRON_CLASS"
          />
        </span>
        <span
          :id="id"
          data-slot="field-legend-text"
          :data-testid="`${testId}__text`"
          ><slot
        /></span>
        <span
          aria-hidden="true"
          class="absolute hidden inset-[min(0rem,calc(50%-22px))] pointer-coarse:block"
        />
      </button>
      <span
        v-else
        :id="id"
        data-slot="field-legend-text"
        :data-testid="`${testId}__text`"
        ><slot
      /></span>
      <Hint
        v-if="hint"
        :content="hint"
        :data-testid="`${testId}__hint`"
      />
    </span>
    <slot v-else />
  </legend>
</template>
