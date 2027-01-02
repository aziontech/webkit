<script setup lang="ts">
  import ConfirmDialog from '@aziontech/ui/confirm-dialog'
  import { computed } from 'vue'

  import { FILE_BROWSER_COPY, type FileBrowserCopy } from './view-file-browser.file-browser-copy'
  import type { FileRow } from './view-file-browser.file-rows'

  const props = withDefaults(
    defineProps<{
      pending: FileRow | null
      /** The delete request is in flight: Delete spins and the dialog stays open. */
      deleting?: boolean
      /** Why the delete was refused, shown in place of the warning. */
      error?: string
      /** Copy that replaces the English defaults, key by key. */
      labels?: Partial<FileBrowserCopy>
    }>(),
    { deleting: false, error: '', labels: () => ({}) }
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
    :confirm-label="pending?.kind === 'folder' ? copy.deleteFolder : copy.deleteFile"
    :warning="copy.deleteWarning"
    :loading="deleting"
    :error="error"
    :confirmation-phrase="pending?.name ?? ''"
    @confirm="(event: Event) => emit('confirm', event)"
  >
    <p class="m-0 text-body-sm text-(--text-muted)">
      {{ pending?.kind === 'folder' ? copy.deleteFolderConsequence : copy.deleteFileConsequence }}
    </p>
  </ConfirmDialog>
</template>
