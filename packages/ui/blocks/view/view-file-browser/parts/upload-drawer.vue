<script setup lang="ts">
  import Button from '@aziontech/ui/button'
  import ConfirmDialog from '@aziontech/ui/confirm-dialog'
  import DrawerContent from '@aziontech/ui/drawer-content'
  import DrawerDescription from '@aziontech/ui/drawer-description'
  import Drawer from '@aziontech/ui/drawer-root'
  import DrawerTitle from '@aziontech/ui/drawer-title'
  import FileDropzone from '@aziontech/ui/file-dropzone'
  import FileTokenGroup, { type FileTokenGroupItem } from '@aziontech/ui/file-token-group'
  import PanelBody from '@aziontech/ui/panel-body'
  import PanelFooter from '@aziontech/ui/panel-footer'
  import PanelHeader from '@aziontech/ui/panel-header'
  import { useFilePicker } from '@aziontech/ui/use-file-picker'
  import { useLeaveGuard } from '@aziontech/ui/use-leave-guard'
  import { computed, ref, watch } from 'vue'

  import { FILE_BROWSER_COPY, type FileBrowserCopy } from '../lib/file-browser-copy'
  import { UPLOAD_LIMIT } from '../lib/file-rows'

  type PickedFile = FileTokenGroupItem & { file: File }

  const props = withDefaults(
    defineProps<{
      uploadMode: 'files' | 'folder'
      path: string
      rootName: string
      /** Copy that replaces the English defaults, key by key. */
      labels?: Partial<FileBrowserCopy>
    }>(),
    { labels: () => ({}) }
  )

  const emit = defineEmits<{
    upload: [event: MouseEvent, files: File[]]
  }>()

  const open = defineModel<boolean>('open', { default: false })

  const copy = computed<FileBrowserCopy>(() => ({ ...FILE_BROWSER_COPY, ...props.labels }))

  const picked = ref<PickedFile[]>([])
  const filePicker = useFilePicker({ multiple: true })
  const folderPicker = useFilePicker({ directory: true })

  const toPicked = (file: File): PickedFile => ({
    file,
    error: file.size > UPLOAD_LIMIT ? copy.value.fileTooLarge : undefined,
    warning: file.size === 0 ? copy.value.fileEmpty : undefined
  })
  const pickable = computed(() => picked.value.filter((item) => !item.error))
  const addPicked = (files: FileList | File[]) => {
    picked.value = [...picked.value, ...Array.from(files).map(toPicked)]
  }
  const pickFrom = async (picker: typeof filePicker) => addPicked(await picker.open())
  const removePicked = (index: number) => {
    picked.value = picked.value.filter((_, position) => position !== index)
  }

  const guard = useLeaveGuard(
    () => picked.value.map(({ file }) => ({ name: file.name, size: file.size })),
    {
      enabled: () => open.value,
      onDiscard: () => {
        picked.value = []
      }
    }
  )

  watch(
    open,
    (now) => {
      if (!now) return
      picked.value = []
      guard.commit()
    },
    { immediate: true }
  )

  const onOpenChange = async (next: boolean) => {
    if (next || (await guard.confirmLeave())) open.value = next
  }

  const startUpload = (event: MouseEvent) => {
    if (!pickable.value.length) return
    emit(
      'upload',
      event,
      pickable.value.map((item) => item.file)
    )
  }
</script>

<template>
  <Drawer
    :open="open"
    size="medium"
    @update:open="onOpenChange"
  >
    <DrawerContent>
      <PanelHeader class="w-full">
        <div class="flex min-w-0 flex-col gap-(--spacing-2xs)">
          <DrawerTitle>{{
            uploadMode === 'folder' ? copy.uploadFolderTitle : copy.uploadFilesTitle
          }}</DrawerTitle>
          <DrawerDescription>{{
            uploadMode === 'folder'
              ? copy.uploadFolderDescription(path || rootName)
              : copy.uploadFilesDescription(path || rootName)
          }}</DrawerDescription>
        </div>
      </PanelHeader>
      <PanelBody>
        <div class="flex flex-col gap-(--spacing-md)">
          <FileDropzone
            :directories="uploadMode === 'folder'"
            :title="uploadMode === 'folder' ? copy.dropFolder : undefined"
            :description="copy.uploadLimit"
            @drop="(_event, files) => addPicked(files)"
          >
            <Button
              key="button-1"
              v-if="uploadMode === 'folder'"
              :label="copy.browseFolder"
              variant="secondary"
              size="medium"
              icon="az az-folder-open"
              @click="pickFrom(folderPicker)"
            />
            <Button
              key="button-2"
              v-else
              :label="copy.browseFiles"
              variant="secondary"
              size="medium"
              @click="pickFrom(filePicker)"
            />
          </FileDropzone>
          <FileTokenGroup
            v-if="picked.length"
            :items="picked"
            :limit="5"
            :aria-label="copy.filesToUpload"
            @remove="(_event, { index }) => removePicked(index)"
          />
        </div>
      </PanelBody>
      <PanelFooter>
        <Button
          :label="copy.cancel"
          variant="outline"
          size="medium"
          @click="onOpenChange(false)"
        />
        <Button
          :label="copy.uploadCount(pickable.length)"
          variant="primary"
          size="medium"
          icon="az az-upload"
          :disabled="!pickable.length"
          @click="startUpload"
        />
      </PanelFooter>
      <ConfirmDialog v-bind="guard.dialogProps.value">
        <template #actions>
          <Button
            :label="guard.labels.value.keepEditing"
            variant="ghost"
            size="medium"
            data-autofocus
            @click="guard.keepEditing"
          />
          <Button
            :label="guard.labels.value.discard"
            variant="danger"
            size="medium"
            @click="guard.discardAndLeave"
          />
        </template>
      </ConfirmDialog>
    </DrawerContent>
  </Drawer>
</template>
