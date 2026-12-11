<script setup lang="ts">
  import Alert from '@aziontech/ui/alert'
  import Breadcrumb from '@aziontech/ui/breadcrumb-root'
  import Card from '@aziontech/ui/card'
  import SplitButton from '@aziontech/ui/split-button'
  import { computed } from 'vue'

  import { FILE_BROWSER_COPY, type FileBrowserCopy } from './view-file-browser.file-browser-copy'
  import { addToFilesActionsOf } from './view-file-browser.file-rows'
  import FolderSearchRow from './view-file-browser-folder-search-row.vue'
  import StorageTitle from './view-file-browser-storage-title.vue'

  const props = withDefaults(
    defineProps<{
      rootName: string
      crumbs: { label: string; href: string }[]
      error: string
      /** Copy that replaces the English defaults, key by key. */
      labels?: Partial<FileBrowserCopy>
    }>(),
    { labels: () => ({}) }
  )

  const emit = defineEmits<{
    navigate: [event: MouseEvent, href: string]
    refresh: [event: MouseEvent]
    retry: [event: MouseEvent]
  }>()

  const copy = computed<FileBrowserCopy>(() => ({ ...FILE_BROWSER_COPY, ...props.labels }))
</script>

<template>
  <Card>
    <template #default>
      <div class="flex w-full flex-col gap-(--spacing-sm)">
        <StorageTitle :name="rootName" />
        <FolderSearchRow
          :loading="false"
          :exportable="false"
          disabled
          :labels="labels"
          @refresh="(event: MouseEvent) => emit('refresh', event)"
        />
        <div class="flex w-full items-center justify-between gap-(--spacing-xs)">
          <div class="min-w-0 flex-1">
            <Breadcrumb
              :aria-label="copy.folderPath"
              :items="crumbs"
              class="w-full"
              @navigate="(event: MouseEvent, href: string) => emit('navigate', event, href)"
            />
          </div>
          <div class="flex shrink-0 items-center gap-(--spacing-xs)">
            <SplitButton
              :label="copy.addToFiles"
              icon="az az-plus"
              variant="primary"
              size="medium"
              :items="addToFilesActionsOf(copy)"
              disabled
            />
          </div>
        </div>
        <Alert
          severity="danger"
          :label="error"
          :action-label="copy.retry"
          @action="(event) => emit('retry', event)"
        />
      </div>
    </template>
  </Card>
</template>
