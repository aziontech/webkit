<script setup lang="ts">
  import Button from '@aziontech/ui/button'
  import SelectionBar from '@aziontech/ui/selection-bar'

  export interface MoveSelectionBarProps {
    /** How many files are selected. */
    count: number
    /** At least one selected entry is a file, so Move is available. */
    movable: boolean
  }

  defineProps<MoveSelectionBarProps>()

  const emit = defineEmits<{
    clear: [event: MouseEvent]
    move: [event: MouseEvent]
  }>()
</script>

<template>
  <SelectionBar
    :count="count"
    aria-label="File actions"
    @clear="(event) => emit('clear', event)"
  >
    <template #actions>
      <Button
        label="Move"
        icon="az az-arrow-right-left"
        variant="outline"
        size="small"
        :disabled="!movable"
        disabled-reason="Folders cannot be moved. Select one or more files."
        @click="(event: MouseEvent) => emit('move', event)"
      />
    </template>
  </SelectionBar>
</template>
