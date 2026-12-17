<script setup lang="ts">
  import { computed, useAttrs } from 'vue'

  import Switch from '../../../input/switch/switch.vue'

  defineOptions({ name: 'CollectionControlsSwitchRow', inheritAttrs: false })

  interface Props {
    /** The id that ties the row's label to its switch. */
    id: string
    /** The name of the setting the switch turns on and off. */
    label: string
  }

  defineProps<Props>()

  const checked = defineModel<boolean>({ required: true })

  const attrs = useAttrs()

  const testId = computed(() => {
    const id = attrs['data-testid']
    return typeof id === 'string' ? id : 'collection-controls-switch-row'
  })
</script>

<template>
  <label
    v-bind="$attrs"
    :for="id"
    :data-testid="testId"
    class="flex min-h-8 cursor-pointer items-center justify-between gap-(--spacing-md) text-label-sm text-(--text-default) pointer-coarse:min-h-11"
  >
    <span>{{ label }}</span>
    <Switch
      :id="id"
      v-model="checked"
    />
  </label>
</template>
