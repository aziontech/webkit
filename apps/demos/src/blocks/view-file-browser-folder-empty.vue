<script setup lang="ts">
  import Button from '@aziontech/ui/button'
  import EmptyState from '@aziontech/ui/empty-state'
  import ListState from '@aziontech/ui/list-state'
  import SplitButton, { type SplitButtonItem } from '@aziontech/ui/split-button'
  import { computed } from 'vue'

  import { FILE_BROWSER_COPY, type FileBrowserCopy } from './view-file-browser.file-browser-copy'
  import { addToFilesActionsOf } from './view-file-browser.file-rows'

  const props = withDefaults(
    defineProps<{
      filtered: boolean
      /** Copy that replaces the English defaults, key by key. */
      labels?: Partial<FileBrowserCopy>
    }>(),
    { labels: () => ({}) }
  )

  const emit = defineEmits<{
    'clear-filters': [event: MouseEvent]
    add: [event: MouseEvent]
    'add-item': [event: MouseEvent | KeyboardEvent, item: SplitButtonItem]
  }>()

  const copy = computed<FileBrowserCopy>(() => ({ ...FILE_BROWSER_COPY, ...props.labels }))
</script>

<template>
  <ListState
    key="empty-state-1"
    v-if="filtered"
    size="medium"
    :count="0"
    filtered
    :no-match="copy.noMatchTitle"
    :no-match-description="copy.noMatchDescription"
  >
    <template #no-match-actions>
      <Button
        :label="copy.clearFilters"
        variant="secondary"
        size="small"
        @click="(event: MouseEvent) => emit('clear-filters', event)"
      />
    </template>
  </ListState>
  <EmptyState
    key="empty-state-2"
    v-else
    size="medium"
    :title="copy.emptyTitle"
    :description="copy.emptyDescription"
  >
    <template #actions>
      <SplitButton
        :label="copy.addToFiles"
        icon="az az-plus"
        variant="secondary"
        size="medium"
        :items="addToFilesActionsOf(copy)"
        @click="(event: MouseEvent) => emit('add', event)"
        @item-click="(event, item) => emit('add-item', event, item)"
      />
    </template>
  </EmptyState>
</template>
