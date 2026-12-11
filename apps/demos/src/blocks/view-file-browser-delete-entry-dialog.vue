<script setup lang="ts">
  import Alert from '@aziontech/ui/alert'
  import ConfirmDialog from '@aziontech/ui/confirm-dialog'
  import { computed } from 'vue'

  import { FILE_BROWSER_COPY, type FileBrowserCopy } from './view-file-browser.file-browser-copy'
  import type { FileRow } from './view-file-browser.file-rows'

  const props = withDefaults(
    defineProps<{
      pending: FileRow | null
      /** Copy that replaces the English defaults, key by key. */
      labels?: Partial<FileBrowserCopy>
    }>(),
    { labels: () => ({}) }
  )

  const copy = computed<FileBrowserCopy>(() => ({ ...FILE_BROWSER_COPY, ...props.labels }))

  const emit = defineEmits<{
    confirm: [event: Event]
  }>()

  const open = defineModel<boolean>('open', { default: false })
</script>

<template>
  <ConfirmDialog
    v-model:open="open"
    :title="pending?.kind === 'folder' ? copy.deleteFolder : copy.deleteFile"
    size="medium"
    :confirm-label="pending?.kind === 'folder' ? copy.deleteFolder : copy.deleteFile"
    :confirmation-phrase="pending?.name ?? ''"
    @confirm="(event: Event) => emit('confirm', event)"
  >
    <div class="flex flex-col gap-(--spacing-md)">
      <Alert
        severity="warning"
        :label="copy.deleteWarning"
      />
      <p class="m-0 text-body-sm text-(--text-muted)">
        {{ pending?.kind === 'folder' ? copy.deleteFolderConsequence : copy.deleteFileConsequence }}
      </p>
    </div>
  </ConfirmDialog>
</template>
