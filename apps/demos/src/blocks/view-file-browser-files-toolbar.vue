<script setup lang="ts">
  import Breadcrumb from '@aziontech/ui/breadcrumb-root'
  import SplitButton, { type SplitButtonItem } from '@aziontech/ui/split-button'
  import { computed, ref } from 'vue'

  import { FILE_BROWSER_COPY, type FileBrowserCopy } from './view-file-browser.file-browser-copy'
  import { addToFilesActionsOf } from './view-file-browser.file-rows'
  import type { FileBrowserCrumb } from './view-file-browser.use-view-file-browser'
  import FolderSearchRow from './view-file-browser-folder-search-row.vue'
  import SelectionBar from './view-file-browser-selection-bar.vue'
  import StorageTitle from './view-file-browser-storage-title.vue'

  export interface FilesToolbarProps {
    /** The storage name, the page heading. */
    rootName: string
    /** The crumbs of the folder path. */
    crumbs: FileBrowserCrumb[]
    /** The listing is loading: Refresh spins. */
    loading: boolean
    /** Download CSV is available. */
    exportable: boolean
    /** Files can be selected and moved. */
    movable: boolean
    /** How many rows are selected; zero hides the selection bar. */
    selectedCount: number
    /** The selection holds at least one file. */
    movableSelection: boolean
    /** Copy that replaces the English defaults, key by key. */
    labels?: Partial<FileBrowserCopy>
  }

  const props = withDefaults(defineProps<FilesToolbarProps>(), {
    labels: () => ({})
  })

  const search = defineModel<string>('search', { default: '' })

  const emit = defineEmits<{
    refresh: [event: MouseEvent]
    download: [event: MouseEvent]
    navigate: [event: MouseEvent, href: string]
    add: [event: MouseEvent]
    'add-item': [event: MouseEvent | KeyboardEvent, item: SplitButtonItem]
    clear: [event: MouseEvent]
    move: [event: MouseEvent]
  }>()

  const copy = computed<FileBrowserCopy>(() => ({ ...FILE_BROWSER_COPY, ...props.labels }))

  const selectionHostEl = ref<HTMLElement | null>(null)
  const addHostEl = ref<HTMLElement | null>(null)

  defineExpose({
    /** Focuses the first toolbar control after a move, or Add to files after an upload. */
    focusAfterTransfer: (moved: boolean) => {
      const host = moved ? selectionHostEl.value : addHostEl.value
      host?.querySelector<HTMLElement>(moved ? 'input, button' : 'button')?.focus()
    }
  })
</script>

<template>
  <div
    ref="selectionHostEl"
    class="@container/files-toolbar flex w-full flex-col gap-(--spacing-sm)"
  >
    <StorageTitle :name="rootName" />

    <FolderSearchRow
      v-model:search="search"
      :loading="loading"
      :exportable="exportable"
      :labels="labels"
      @refresh="(event) => emit('refresh', event)"
      @download="(event) => emit('download', event)"
    />

    <div class="flex w-full flex-wrap items-center justify-between gap-(--spacing-xs)">
      <div class="min-w-0 basis-full @md/files-toolbar:basis-0 @md/files-toolbar:grow">
        <Breadcrumb
          :aria-label="copy.folderPath"
          :items="crumbs"
          class="w-full"
          @navigate="(event, href) => emit('navigate', event, href)"
        />
      </div>
      <div
        ref="addHostEl"
        class="shrink-0"
      >
        <SplitButton
          :label="copy.addToFiles"
          icon="az az-plus"
          variant="primary"
          size="medium"
          :items="addToFilesActionsOf(copy)"
          @click="(event) => emit('add', event)"
          @item-click="(event, item) => emit('add-item', event, item)"
        />
      </div>
    </div>

    <SelectionBar
      v-if="movable && selectedCount"
      :selected-count="selectedCount"
      :movable-selection="movableSelection"
      :labels="labels"
      @clear="(event) => emit('clear', event)"
      @move="(event) => emit('move', event)"
    />
  </div>
</template>
