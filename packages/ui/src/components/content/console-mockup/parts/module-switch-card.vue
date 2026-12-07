<script setup lang="ts">
  import MockupSwitchField from './mockup-switch-field.vue'

  defineOptions({ name: 'ModuleSwitchCard' })

  interface Props {
    /** Name of the module. */
    title: string
    /** What the module does. */
    description: string
    /** Whether the module is switched on. */
    checked?: boolean
    /** Whether the switch is locked. */
    disabled?: boolean
    /** Key the collaborator cursor finds the switch by. */
    cursorKey?: string
  }

  withDefaults(defineProps<Props>(), { checked: false, disabled: false, cursorKey: undefined })

  defineSlots<{
    /** Content under the description. */
    default(): unknown
  }>()

  const ROOT_CLASS =
    'flex rounded-(--shape-card) border border-(--border-default) p-(--spacing-md) transition-colors duration-moderate-01 ease-productive-entrance ' +
    'data-on:border-(--primary) ' +
    'motion-reduce:transition-none'
</script>

<template>
  <div
    :data-on="checked || null"
    :class="ROOT_CLASS"
  >
    <MockupSwitchField
      :title="title"
      :description="description"
      :checked="checked"
      :disabled="disabled"
      :cursor-key="cursorKey"
    >
      <slot />
    </MockupSwitchField>
  </div>
</template>
