<script setup lang="ts">
  import Input from '@aziontech/ui/input'
  import Select, { type SelectOptionItem } from '@aziontech/ui/select'

  import type { RuleBuilderBehaviorField } from '../edit-rule-builder.vue'

  export interface RuleBehaviorFieldProps {
    /** The field to draw: a select when it has options, an input when it has none. */
    field: RuleBuilderBehaviorField
    /** The choices of the field. */
    options?: SelectOptionItem[]
    /** The id a label points at. */
    id?: string
    /** Locks the field. */
    disabled?: boolean
    /** Marks the field in error. */
    invalid?: boolean
  }

  const props = withDefaults(defineProps<RuleBehaviorFieldProps>(), {
    options: undefined,
    id: undefined,
    disabled: false,
    invalid: false
  })

  const model = defineModel<string>()

  const labelOf = (value: unknown) =>
    props.options?.find((option) => option.value === value)?.label ?? String(value ?? '')
</script>

<template>
  <Select
    v-if="options"
    v-model="model"
    :options="options"
    size="large"
    class="w-full"
    :disabled="disabled"
    :placeholder="field.placeholder"
    :required="!field.optional"
    :invalid="invalid"
    :display-value="labelOf"
  >
    <Select.Trigger
      :id="id"
      :aria-label="field.label"
    />
    <Select.Content />
  </Select>
  <Input
    v-else
    :id="id"
    v-model="model"
    size="large"
    class="w-full"
    :aria-label="field.label"
    :placeholder="field.placeholder"
    :inputmode="field.range ? 'numeric' : undefined"
    :disabled="disabled"
    :required="!field.optional"
    :invalid="invalid"
  />
</template>
