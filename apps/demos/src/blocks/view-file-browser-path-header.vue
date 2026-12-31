<script setup lang="ts">
  import Breadcrumb from '@aziontech/ui/breadcrumb-root'
  import ResourceActions from '@aziontech/ui/resource-actions'
  import SplitButton, { type SplitButtonItem } from '@aziontech/ui/split-button'
  import { computed, ref } from 'vue'

  import { FILE_BROWSER_COPY, type FileBrowserCopy } from './view-file-browser.file-browser-copy'
  import { addToFilesActionsOf } from './view-file-browser.file-rows'
  import type { FileBrowserCrumb } from './view-file-browser.use-view-file-browser'

  export interface PathHeaderProps {
    /** The storage name, the page heading for assistive technology. */
    rootName: string
    /** The crumbs of the folder path, the storage name first. */
    crumbs: FileBrowserCrumb[]
    /** Add to files is unavailable, while the folder could not load. */
    disabled?: boolean
    /** Address of the Events page filtered to this bucket; left out, View in Events is hidden. */
    eventsHref?: string
    /** Copy that replaces the English defaults, key by key. */
    labels?: Partial<FileBrowserCopy>
  }

  const props = withDefaults(defineProps<PathHeaderProps>(), {
    disabled: false,
    eventsHref: undefined,
    labels: () => ({})
  })

  const emit = defineEmits<{
    navigate: [event: MouseEvent, href: string]
    add: [event: MouseEvent]
    'add-item': [event: MouseEvent | KeyboardEvent, item: SplitButtonItem]
  }>()

  const copy = computed<FileBrowserCopy>(() => ({ ...FILE_BROWSER_COPY, ...props.labels }))
  const addHostEl = ref<HTMLElement | null>(null)

  defineExpose({
    /** Moves focus to Add to files. */
    focusAdd: () => addHostEl.value?.querySelector<HTMLElement>('button')?.focus()
  })
</script>

<template>
  <header
    class="@container/path-header flex w-full flex-wrap items-center justify-between gap-(--spacing-md)"
  >
    <h1 class="sr-only">{{ rootName }}</h1>
    <div class="min-w-0 basis-full @md/path-header:basis-0 @md/path-header:grow">
      <Breadcrumb
        :aria-label="copy.folderPath"
        :items="crumbs"
        class="w-full"
        @navigate="(event, href) => emit('navigate', event, href)"
      />
    </div>
    <div
      ref="addHostEl"
      class="flex grow items-center justify-between gap-(--spacing-xs) @md/path-header:grow-0"
    >
      <SplitButton
        :label="copy.addToFiles"
        icon="az az-plus"
        variant="primary"
        size="medium"
        :items="addToFilesActionsOf(copy)"
        :disabled="disabled"
        @click="(event) => emit('add', event)"
        @item-click="(event, item) => emit('add-item', event, item)"
      />
      <ResourceActions
        :label="copy.pageActions"
        size="medium"
        :events-href="eventsHref"
      />
    </div>
  </header>
</template>
