<script setup lang="ts">
  import { computed, useAttrs } from 'vue'

  import Button from '../../../action/button/button.vue'

  defineOptions({
    name: 'ToastAction',
    inheritAttrs: false
  })

  export interface ToastActionProps {
    /** Visible label of the action control. */
    label: string
  }

  defineProps<ToastActionProps>()

  const emit = defineEmits<{
    click: [event: MouseEvent]
  }>()

  const attrs = useAttrs()
  const testId = computed(() => (attrs['data-testid'] as string | undefined) ?? 'toast-action')

  const onClick = (event: MouseEvent) => emit('click', event)
</script>

<template>
  <Button
    data-slot="toast-action"
    v-bind="$attrs"
    variant="ghost"
    size="small"
    :label="label"
    :data-testid="testId"
    @click="onClick"
  />
</template>
