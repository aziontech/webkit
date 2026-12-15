<script setup lang="ts">
  import Button from '@aziontech/ui/button'
  import SelectionBar from '@aziontech/ui/selection-bar'
  import { computed } from 'vue'

  import { FILE_BROWSER_COPY, type FileBrowserCopy } from './view-file-browser.file-browser-copy'

  export interface MoveSelectionBarProps {
    /** How many files are selected. */
    count: number
    /** At least one selected entry is a file, so Move is available. */
    movable: boolean
    /** Copy that replaces the English defaults, key by key. */
    labels?: Partial<FileBrowserCopy>
  }

  const props = withDefaults(defineProps<MoveSelectionBarProps>(), { labels: () => ({}) })

  const emit = defineEmits<{
    clear: [event: MouseEvent]
    move: [event: MouseEvent]
  }>()

  const copy = computed<FileBrowserCopy>(() => ({ ...FILE_BROWSER_COPY, ...props.labels }))
</script>

<template>
  <SelectionBar
    :count="count"
    :aria-label="copy.fileActions"
    @clear="(event) => emit('clear', event)"
  >
    <template #actions>
      <Button
        :label="copy.move"
        icon="az az-arrow-right-left"
        variant="outline"
        size="small"
        :disabled="!movable"
        :disabled-reason="copy.moveFoldersOnly"
        @click="(event: MouseEvent) => emit('move', event)"
      />
    </template>
  </SelectionBar>
</template>
