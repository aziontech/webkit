<script setup lang="ts">
  import Button from '@aziontech/ui/button'
  import DialogContent from '@aziontech/ui/dialog-content'
  import DialogDescription from '@aziontech/ui/dialog-description'
  import Dialog from '@aziontech/ui/dialog-root'
  import DialogTitle from '@aziontech/ui/dialog-title'
  import FileSize from '@aziontech/ui/file-size'
  import PanelBody from '@aziontech/ui/panel-body'
  import PanelFooter from '@aziontech/ui/panel-footer'
  import PanelHeader from '@aziontech/ui/panel-header'
  import Tag from '@aziontech/ui/tag'
  import { useLocale } from '@aziontech/ui/use-locale'
  import { computed } from 'vue'

  import {
    DEPLOY_PROGRESS_DIALOG_COPY,
    type DeployProgressDialogCopy
  } from '../deploy-progress-dialog-copy'

  /** One dropped file. */
  export interface DeployProgressDialogFile {
    /** The path inside the folder. */
    path: string
    /** Its size in bytes. */
    size: number
  }

  export interface DropConfirmDialogProps {
    /** The dropped files; the first 100 are listed. */
    files?: DeployProgressDialogFile[]
    /** How many Deployment Settings production deploys with. */
    count: number
    /** The resource the dropped files deploy to. */
    resourceName?: string
    /** Copy that replaces the English defaults, key by key. */
    labels?: Partial<DeployProgressDialogCopy>
  }

  const props = withDefaults(defineProps<DropConfirmDialogProps>(), {
    files: () => [],
    resourceName: '',
    labels: () => ({})
  })

  const emit = defineEmits<{
    /** Deploy was pressed. */
    deploy: []
  }>()

  /** Whether the dialog is open. */
  const open = defineModel<boolean>('open', { default: false })

  const { formatFileSize } = useLocale()

  const copy = computed<DeployProgressDialogCopy>(() => ({
    ...DEPLOY_PROGRESS_DIALOG_COPY,
    ...props.labels
  }))

  const FILE_LIMIT = 100
  const shownFiles = computed(() => props.files.slice(0, FILE_LIMIT))
  const hiddenFileCount = computed(() => props.files.length - shownFiles.value.length)

  const manifest = computed(() =>
    copy.value.dropManifest(
      props.files.length,
      formatFileSize(props.files.reduce((total, file) => total + file.size, 0))
    )
  )

  const FILE_LIST_CLASS =
    'm-0 flex max-h-64 min-w-0 list-none flex-col gap-(--spacing-2xs) overflow-auto overscroll-contain p-0 ' +
    'focus-ring'
</script>

<template>
  <Dialog
    data-block="create/create-deploy-progress-dialog"
    v-model:open="open"
    size="medium"
  >
    <DialogContent>
      <PanelHeader class="w-full">
        <DialogTitle>{{ copy.dropTitle }}</DialogTitle>
      </PanelHeader>

      <PanelBody>
        <div class="flex flex-col gap-(--spacing-md)">
          <div class="flex min-w-0 flex-col gap-(--spacing-xs)">
            <div class="flex min-w-0 items-center gap-(--spacing-xs)">
              <span
                v-if="resourceName"
                class="truncate text-body-sm text-(--text-default)"
                >{{ resourceName }}</span
              >
              <Tag
                :label="copy.dropEnvironment"
                severity="neutral"
                size="small"
                class="shrink-0"
              />
            </div>
            <DialogDescription>
              {{ copy.dropDescription(resourceName, count, copy.settingsNoun(count)) }}
            </DialogDescription>
          </div>

          <div
            class="flex min-w-0 flex-col gap-(--spacing-sm) rounded-(--shape-card) border border-(--border-default) bg-(--bg-surface) p-(--spacing-sm)"
          >
            <div class="flex min-w-0 items-center gap-(--spacing-sm)">
              <i
                class="az az-folder shrink-0 text-(--text-muted)"
                aria-hidden="true"
              />
              <div class="flex min-w-0 flex-col">
                <span class="truncate text-body-sm text-(--text-default)">{{
                  copy.droppedFiles
                }}</span>
                <span class="text-body-xs text-(--text-muted)">{{ manifest }}</span>
              </div>
            </div>
            <ul
              v-if="files.length"
              :aria-label="copy.droppedFiles"
              tabindex="0"
              :class="FILE_LIST_CLASS"
            >
              <li
                v-for="file in shownFiles"
                :key="file.path"
                class="flex min-w-0 items-center gap-(--spacing-sm) rounded-(--shape-control) border border-(--border-default) bg-(--bg-surface-raised) px-(--spacing-sm) py-(--spacing-xs)"
              >
                <i
                  class="az az-file shrink-0 text-(--text-muted)"
                  aria-hidden="true"
                />
                <span
                  dir="ltr"
                  class="min-w-0 truncate text-body-code-sm text-(--text-default)"
                  :title="file.path"
                >
                  {{ file.path }}
                </span>
                <span class="ms-auto shrink-0 text-body-xs text-(--text-muted)">
                  <FileSize :bytes="file.size" />
                </span>
              </li>
              <li
                v-if="hiddenFileCount > 0"
                class="px-(--spacing-sm) py-(--spacing-xs) text-body-xs text-(--text-muted)"
              >
                {{ copy.dropMoreFiles(hiddenFileCount) }}
              </li>
            </ul>
          </div>
        </div>
      </PanelBody>

      <PanelFooter>
        <Button
          :label="copy.cancel"
          variant="ghost"
          size="medium"
          @click="open = false"
        />
        <Button
          :label="copy.deployToProduction"
          variant="primary"
          size="medium"
          icon="az az-cloud-upload"
          :disabled="!files.length"
          @click="emit('deploy')"
        />
      </PanelFooter>
    </DialogContent>
  </Dialog>
</template>
