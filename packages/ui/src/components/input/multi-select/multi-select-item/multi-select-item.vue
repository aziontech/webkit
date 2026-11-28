<script setup lang="ts">
  import { computed, h, inject, onBeforeUnmount, onMounted, ref, useAttrs } from 'vue'

  import Checkbox from '../../checkbox/checkbox.vue'
  import { SelectLabelProbeInjectionKey } from '../../select/injection-key'
  import SelectItemRow from '../../select/parts/select-item-row.vue'
  import { MultiSelectGroupInjectionKey, MultiSelectInjectionKey } from '../injection-key'

  defineOptions({
    name: 'MultiSelectItem',
    inheritAttrs: false
  })

  export interface MultiSelectItemProps {
    /** Stable value that identifies this option in the selection. */
    value: unknown
    /** Azion icon class for the leading decorative icon. */
    icon?: string
    /** Disables this single option; does not affect the parent multi-select. */
    disabled?: boolean
  }
  const props = withDefaults(defineProps<MultiSelectItemProps>(), {
    icon: '',
    disabled: false
  })

  const slots = defineSlots<{
    default(): unknown
    leading(): unknown
    tag(): unknown
  }>()

  const ctx = inject(MultiSelectInjectionKey)
  if (!ctx) {
    throw new Error('MultiSelectItem must be used inside MultiSelect.')
  }

  const probing = inject(SelectLabelProbeInjectionKey, false)

  const attrs = useAttrs()

  const testId = computed(() => (attrs['data-testid'] as string | undefined) ?? 'multi-select-item')

  const group = inject(MultiSelectGroupInjectionKey, null)

  const id = Symbol('MultiSelectItem')
  const labelText = ref('')
  const rowCtx = {
    ...ctx,
    registerLabel: (value: unknown, text: string) => {
      labelText.value = text
      ctx.registerLabel(value, text)
    }
  }
  const visible = computed(() => ctx.matches(labelText.value))
  if (group && !probing) {
    onMounted(() => group.register(id, visible))
    onBeforeUnmount(() => group.unregister(id))
  }

  const checked = computed(() => ctx.isSelected(props.value))

  const indicator = () =>
    h('span', { inert: '', 'aria-hidden': 'true', class: 'contents' }, [
      h(Checkbox, {
        modelValue: checked.value,
        class: 'pointer-events-none',
        tabindex: -1,
        'data-testid': `${testId.value}__indicator`
      })
    ])

  const row = () =>
    h(
      SelectItemRow,
      { ...attrs, ...props, ctx: rowCtx, testId: testId.value, 'data-slot': 'multi-select-item' },
      { ...slots, indicator }
    )
</script>

<template>
  <component
    :is="row()"
    v-if="!probing || ctx.isSelected(value)"
    v-show="visible"
  />
</template>
