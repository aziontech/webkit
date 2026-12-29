<script setup lang="ts">
  import { shallowRef } from 'vue'

  import { useHandleMenuTrigger } from '../../../../composables/use-handle-menu'
  import { RESIZE_HANDLE_CLASS } from '../lib/grid-classes'

  defineOptions({ name: 'DataGridResizeHandle' })

  interface Props {
    /** Width of the column, in pixels. */
    width: number
    /** Smallest width of the column. */
    minWidth: number
    /** Largest width of the column. */
    maxWidth: number
  }

  defineProps<Props>()

  const emit = defineEmits<{
    /** A click or Space asked for the size steps. */
    open: [event: MouseEvent | KeyboardEvent]
  }>()

  const handleEl = shallowRef<HTMLElement | null>(null)

  useHandleMenuTrigger(handleEl, (event) => {
    event.stopPropagation()
    emit('open', event)
  })
</script>

<template>
  <span
    ref="handleEl"
    role="separator"
    tabindex="-1"
    aria-orientation="vertical"
    :aria-valuenow="width"
    :aria-valuemin="minWidth"
    :aria-valuemax="maxWidth"
    :class="RESIZE_HANDLE_CLASS"
  />
</template>
