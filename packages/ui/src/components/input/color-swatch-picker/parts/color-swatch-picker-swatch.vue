<script setup lang="ts">
  import { computed } from 'vue'

  import { useFieldControl } from '../../../../composables/use-field-control'
  import { onNativeRadioKeydown } from '../../../../utils/radio-list'
  import { useRadioGroupContext } from '../../radio-group/composables/use-radio-group-context'

  defineOptions({
    name: 'ColorSwatchPickerSwatch',
    inheritAttrs: false
  })

  export interface ColorSwatchPickerSwatchProps {
    /** The value this swatch writes to the group. */
    value: string
    /** The colour name, the radio's accessible name. */
    label: string
    /** Any CSS colour, drawn as the fill. */
    color: string
    /** Disables this swatch only. */
    disabled?: boolean
  }

  const props = withDefaults(defineProps<ColorSwatchPickerSwatchProps>(), {
    disabled: false
  })

  const ctx = useRadioGroupContext()
  const field = useFieldControl({ disabled: () => props.disabled })

  const checked = computed(() => ctx.value.value === props.value)
  const inactive = computed(() => field.disabled.value || ctx.disabled.value)

  const choose = () => {
    if (inactive.value || ctx.readonly.value) return
    ctx.select(props.value)
  }

  const onControlClick = (event: globalThis.MouseEvent) => {
    if (ctx.readonly.value) event.preventDefault()
  }

  const SWATCH_CLASS =
    'relative inline-flex size-9 pointer-coarse:size-11 shrink-0 cursor-pointer items-center justify-center rounded-full border-2 border-transparent p-(--spacing-2xs) ' +
    'transition-colors duration-fast-02 ease-productive-entrance motion-reduce:transition-none ' +
    '[&:not([data-checked],[data-invalid],[data-disabled],[data-readonly])]:hover:border-(--border-default) has-[:focus-visible]:ring-2 ' +
    'has-[:focus-visible]:ring-(--ring-color) data-[invalid]:not-data-[checked]:border-(--danger-border) data-[checked]:border-(--text-default) ' +
    'data-[readonly]:cursor-default data-[disabled]:cursor-not-allowed data-[disabled]:opacity-50'
</script>

<template>
  <label
    data-slot="color-swatch-picker-swatch"
    :data-value="value"
    :data-checked="checked || undefined"
    :data-disabled="inactive || undefined"
    :data-readonly="ctx.readonly.value || undefined"
    :data-invalid="field.invalid.value || undefined"
    :data-testid="`${ctx.testId.value}__swatch`"
    :class="SWATCH_CLASS"
  >
    <input
      type="radio"
      :name="ctx.name.value"
      :value="value"
      :checked="checked"
      :disabled="inactive"
      :required="field.required.value || undefined"
      :aria-invalid="field.invalid.value || undefined"
      :aria-label="label"
      :data-testid="`${ctx.testId.value}__control`"
      class="absolute inset-0 size-full cursor-pointer appearance-none rounded-full opacity-0 disabled:cursor-not-allowed pointer-coarse:inset-[min(0rem,calc(50%-22px))]"
      @click="onControlClick"
      @change="choose"
      @keydown="onNativeRadioKeydown"
    />
    <span
      aria-hidden="true"
      :data-testid="`${ctx.testId.value}__fill`"
      :style="{ backgroundColor: color }"
      class="pointer-events-none block size-full rounded-full border border-(--border-default)"
    />
  </label>
</template>
