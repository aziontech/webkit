import type { SplitButtonItem } from '@aziontech/ui/split-button'
import { computed, type ComputedRef, type Ref, ref, type WritableComputedRef } from 'vue'

export type UploadMode = 'files' | 'folder'

export interface UseAddToFilesReturn {
  uploadOpen: WritableComputedRef<boolean>
  uploadMode: ComputedRef<UploadMode>
  folderOpen: WritableComputedRef<boolean>
  openUpload: (mode?: UploadMode) => void
  onAddItem: (event: MouseEvent | KeyboardEvent, item: SplitButtonItem) => void
}

const writable = (state: Ref<boolean>) =>
  computed({ get: () => state.value, set: (next: boolean) => (state.value = next) })

export function useAddToFiles(): UseAddToFilesReturn {
  const uploadOpen = ref(false)
  const uploadMode = ref<UploadMode>('files')
  const folderOpen = ref(false)

  const openUpload = (mode: UploadMode = 'files') => {
    uploadMode.value = mode
    uploadOpen.value = true
  }
  const onAddItem = (_event: MouseEvent | KeyboardEvent, item: SplitButtonItem) => {
    if (item.value === 'upload') openUpload()
    if (item.value === 'upload-folder') openUpload('folder')
    if (item.value === 'folder') folderOpen.value = true
  }

  return {
    uploadOpen: writable(uploadOpen),
    uploadMode: computed(() => uploadMode.value),
    folderOpen: writable(folderOpen),
    openUpload,
    onAddItem
  }
}
