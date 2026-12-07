<script setup lang="ts">
  import Field from '../../../input/field/field.vue'
  import FieldContent from '../../../input/field/field-content/field-content.vue'
  import FieldDescription from '../../../input/field/field-description/field-description.vue'
  import FieldLabel from '../../../input/field/field-label/field-label.vue'
  import Switch from '../../../input/switch/switch.vue'

  defineOptions({ name: 'MockupSwitchField' })

  interface Props {
    /** Name of the setting, which labels the switch. */
    title: string
    /** What the setting does; empty draws no description. */
    description?: string
    /** Whether the switch is on. */
    checked?: boolean
    /** Whether the switch is locked. */
    disabled?: boolean
    /** Key the collaborator cursor finds the switch by. */
    cursorKey?: string
  }

  withDefaults(defineProps<Props>(), {
    description: '',
    checked: false,
    disabled: false,
    cursorKey: undefined
  })

  defineSlots<{
    /** Content under the description. */
    default?(): unknown
  }>()
</script>

<template>
  <Field
    orientation="horizontal"
    :disabled="disabled"
  >
    <Switch
      :model-value="checked"
      :data-cursor="cursorKey"
    />
    <FieldContent>
      <FieldLabel>{{ title }}</FieldLabel>
      <FieldDescription v-if="description">{{ description }}</FieldDescription>
      <slot />
    </FieldContent>
  </Field>
</template>
