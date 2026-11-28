<script setup lang="ts">
  import Button from '@aziontech/ui/button'

  export interface LayoutControlsProps {
    /** The layout differs from the default, so Reset layout shows. */
    customized?: boolean
  }

  withDefaults(defineProps<LayoutControlsProps>(), {
    customized: false
  })

  const emit = defineEmits<{
    reset: [event: MouseEvent]
  }>()

  const editing = defineModel<boolean>('editing', { default: false })
</script>

<template>
  <div class="flex min-w-0 flex-wrap items-center gap-(--spacing-xs)">
    <p
      v-if="editing"
      class="m-0 min-w-0 grow text-body-sm text-(--text-muted)"
    >
      Drag a card by its handle to move it, or by its corner to resize it. Focus a handle to use the
      arrow keys. On a narrow screen, use Move up and Move down.
    </p>
    <div class="ms-auto flex shrink-0 items-center gap-(--spacing-xs)">
      <Button
        v-if="customized"
        label="Reset layout"
        variant="ghost"
        size="medium"
        icon="az az-replay"
        @click="(event: MouseEvent) => emit('reset', event)"
      />
      <Button
        :label="editing ? 'Done' : 'Edit layout'"
        :variant="editing ? 'primary' : 'outline'"
        size="medium"
        :icon="editing ? 'az az-check' : 'az az-layout-grid'"
        :aria-pressed="editing"
        @click="editing = !editing"
      />
    </div>
  </div>
</template>
