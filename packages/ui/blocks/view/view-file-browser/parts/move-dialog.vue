<script setup lang="ts">
  import Button from '@aziontech/ui/button'
  import Combobox from '@aziontech/ui/combobox'
  import DialogContent from '@aziontech/ui/dialog-content'
  import DialogDescription from '@aziontech/ui/dialog-description'
  import Dialog from '@aziontech/ui/dialog-root'
  import DialogTitle from '@aziontech/ui/dialog-title'
  import Field from '@aziontech/ui/field'
  import FileSize from '@aziontech/ui/file-size'
  import Kbd from '@aziontech/ui/kbd'
  import PanelBody from '@aziontech/ui/panel-body'
  import PanelFooter from '@aziontech/ui/panel-footer'
  import PanelHeader from '@aziontech/ui/panel-header'
  import { useLocale } from '@aziontech/ui/use-locale'
  import {
    toAriaKeyshortcuts,
    useShortcuts,
    useShortcutsEnabled
  } from '@aziontech/ui/use-shortcuts'
  import { computed, ref, watch } from 'vue'

  import { destinationProblem, type FileRow, normalizeDestination } from '../lib/file-rows'

  const props = defineProps<{
    moving: FileRow[]
    path: string
    rootName: string
    destinationOptions: { value: string; label?: string; description?: string }[]
  }>()

  const emit = defineEmits<{
    move: [event: Event, destination: string]
  }>()

  const open = defineModel<boolean>('open', { default: false })

  const { formatFileSize } = useLocale()

  const destination = ref('')
  const destinationError = ref('')
  const formEl = ref<HTMLFormElement | null>(null)
  const { enabled: shortcutsEnabled } = useShortcutsEnabled()

  const moveTitle = computed(() => {
    const [only] = props.moving
    return props.moving.length === 1 && only
      ? `Move ${only.name}`
      : `Move ${props.moving.length} files`
  })
  const moveLabel = computed(() =>
    props.moving.length === 1 ? 'Move file' : `Move ${props.moving.length} files`
  )
  const movingSize = computed(() =>
    formatFileSize(props.moving.reduce((sum, item) => sum + item.bytes, 0))
  )

  watch(open, (now) => {
    if (!now) return
    destination.value = ''
    destinationError.value = ''
  })

  const confirmMove = (event: Event) => {
    destinationError.value = destinationProblem(destination.value, props.path)
    if (destinationError.value) return
    emit('move', event, normalizeDestination(destination.value))
  }

  useShortcuts({
    keys: 'meta+enter',
    label: () => moveLabel.value,
    group: 'Dialog',
    element: formEl,
    when: () => open.value,
    handler: () => formEl.value?.requestSubmit()
  })
</script>

<template>
  <Dialog
    v-model:open="open"
    size="medium"
  >
    <DialogContent>
      <PanelHeader class="w-full">
        <div class="flex min-w-0 flex-col gap-(--spacing-2xs)">
          <DialogTitle>{{ moveTitle }}</DialogTitle>
          <DialogDescription>
            {{ moving.length === 1 ? '1 file' : `${moving.length} files` }}, {{ movingSize }}, from
            {{ path || rootName }}. Pick a folder or type a new path; leave it empty for the storage
            root.
          </DialogDescription>
        </div>
      </PanelHeader>
      <PanelBody>
        <form
          ref="formEl"
          class="flex flex-col gap-(--spacing-md)"
          novalidate
          @submit.prevent="confirmMove"
        >
          <ul
            aria-label="Files to move"
            tabindex="-1"
            data-autofocus
            class="m-0 flex list-none flex-col gap-(--spacing-2xs) p-0 outline-none"
          >
            <li
              v-for="item in moving"
              :key="item.name"
              class="flex min-w-0 items-center gap-(--spacing-xs) text-body-sm text-(--text-default)"
            >
              <i
                class="az az-file shrink-0 text-(--text-muted)"
                aria-hidden="true"
              />
              <span class="min-w-0 truncate">{{ item.name }}</span>
              <span class="ms-auto shrink-0 text-(--text-muted)">
                <FileSize :bytes="item.bytes" />
              </span>
            </li>
          </ul>
          <Field :invalid="!!destinationError">
            <Field.Label>Destination folder</Field.Label>
            <Combobox
              v-model="destination"
              :options="destinationOptions"
              placeholder="/ (storage root)"
              size="large"
              clearable
              @update:model-value="destinationError = ''"
            />
            <Field.Description
              >A folder that does not exist yet is created with the move.</Field.Description
            >
            <Field.Error v-if="destinationError">{{ destinationError }}</Field.Error>
          </Field>
        </form>
      </PanelBody>
      <PanelFooter>
        <div class="flex w-full justify-end gap-(--spacing-xs)">
          <Button
            label="Cancel"
            variant="outline"
            size="medium"
            @click="open = false"
          />
          <Button
            variant="primary"
            size="medium"
            :aria-keyshortcuts="shortcutsEnabled ? toAriaKeyshortcuts('meta+enter') : undefined"
            @click="confirmMove"
          >
            {{ moveLabel }}
            <Kbd
              meta
              key-name="enter"
              size="small"
              aria-hidden="true"
            />
          </Button>
        </div>
      </PanelFooter>
    </DialogContent>
  </Dialog>
</template>
