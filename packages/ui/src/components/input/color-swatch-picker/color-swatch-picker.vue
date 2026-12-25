<script setup lang="ts">
  import { computed, useAttrs } from 'vue'

  import RadioGroup from '../radio-group/radio-group.vue'
  import ColorSwatchPickerSwatch from './parts/color-swatch-picker-swatch.vue'

  defineOptions({
    name: 'ColorSwatchPicker',
    inheritAttrs: false
  })

  export interface ColorSwatchPickerOption {
    /** The value the swatch writes to the model. */
    value: string
    /** The colour name; it names the swatch's radio. */
    label: string
    /** Any CSS colour, drawn as the swatch fill. */
    color: string
    /** Disables this swatch only. */
    disabled?: boolean
  }

  export interface ColorSwatchPickerProps {
    /** The swatches, in order; color is any CSS colour and label names it. */
    options?: ColorSwatchPickerOption[]
    /** Form field name shared by every swatch; the chosen value submits under it. Empty uses a generated name. */
    name?: string
    /** Disables every swatch and applies the disabled look. */
    disabled?: boolean
    /** Shows the chosen swatch but blocks changing it; the swatches stay focusable. */
    readonly?: boolean
    /** Requires a choice: aria-required on the group and required on the radios. */
    required?: boolean
    /** Marks the group invalid: aria-invalid on the group and the radios, and the danger ring on every swatch. */
    invalid?: boolean
  }

  withDefaults(defineProps<ColorSwatchPickerProps>(), {
    options: () => [],
    name: '',
    disabled: false,
    readonly: false,
    required: false,
    invalid: false
  })

  /** The value of the chosen swatch; undefined while none is chosen. */
  const model = defineModel<string | undefined>()

  const attrs = useAttrs()

  const testId = computed(() =>
    typeof attrs['data-testid'] === 'string' ? attrs['data-testid'] : 'color-swatch-picker'
  )
</script>

<template>
  <RadioGroup
    v-bind="$attrs"
    v-model="model"
    data-slot="color-swatch-picker"
    orientation="horizontal"
    variant="card"
    :name="name"
    :disabled="disabled"
    :readonly="readonly"
    :required="required"
    :invalid="invalid"
    :data-testid="testId"
  >
    <ColorSwatchPickerSwatch
      v-for="option in options"
      :key="option.value"
      :value="option.value"
      :label="option.label"
      :color="option.color"
      :disabled="option.disabled ?? false"
    />
  </RadioGroup>
</template>
