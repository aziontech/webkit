<script setup lang="ts">
  import Button from '@aziontech/ui/button'
  import { computed } from 'vue'

  import { FILE_BROWSER_COPY, type FileBrowserCopy } from './view-file-browser.file-browser-copy'

  const props = withDefaults(
    defineProps<{
      selectedCount: number
      movableSelection: boolean
      /** Copy that replaces the English defaults, key by key. */
      labels?: Partial<FileBrowserCopy>
    }>(),
    { labels: () => ({}) }
  )

  const emit = defineEmits<{
    clear: [event: MouseEvent]
    move: [event: MouseEvent]
  }>()

  const copy = computed<FileBrowserCopy>(() => ({ ...FILE_BROWSER_COPY, ...props.labels }))
</script>

<template>
  <div
    class="flex w-full flex-wrap items-center gap-(--spacing-xs) rounded-(--shape-control) bg-(--bg-surface-raised) px-(--spacing-sm) py-(--spacing-xs)"
  >
    <span class="text-label-sm text-(--text-default)">{{ copy.selectedCount(selectedCount) }}</span>
    <Button
      :label="copy.clearSelection"
      variant="ghost"
      size="small"
      @click="(event: MouseEvent) => emit('clear', event)"
    />
    <div class="ms-auto flex items-center gap-(--spacing-xs)">
      <Button
        :label="copy.move"
        icon="az az-arrow-right-left"
        variant="outline"
        size="small"
        :disabled="!movableSelection"
        :disabled-reason="copy.moveFoldersOnly"
        @click="(event: MouseEvent) => emit('move', event)"
      />
    </div>
  </div>
</template>
