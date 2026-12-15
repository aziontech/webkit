<script setup lang="ts">
  import Button from '@aziontech/ui/button'
  import Combobox from '@aziontech/ui/combobox'
  import ConfirmDialog from '@aziontech/ui/confirm-dialog'
  import DrawerContent from '@aziontech/ui/drawer-content'
  import DrawerDescription from '@aziontech/ui/drawer-description'
  import Drawer from '@aziontech/ui/drawer-root'
  import DrawerTitle from '@aziontech/ui/drawer-title'
  import Field from '@aziontech/ui/field'
  import FileSize from '@aziontech/ui/file-size'
  import Kbd from '@aziontech/ui/kbd'
  import PanelBody from '@aziontech/ui/panel-body'
  import PanelFooter from '@aziontech/ui/panel-footer'
  import PanelHeader from '@aziontech/ui/panel-header'
  import { useLeaveGuard } from '@aziontech/ui/use-leave-guard'
  import { useLocale } from '@aziontech/ui/use-locale'
  import {
    toAriaKeyshortcuts,
    useShortcuts,
    useShortcutsEnabled
  } from '@aziontech/ui/use-shortcuts'
  import { computed, ref, watch } from 'vue'

  import { FILE_BROWSER_COPY, type FileBrowserCopy } from '../lib/file-browser-copy'
  import { destinationProblem, type FileRow, normalizeDestination } from '../lib/file-rows'

  const props = withDefaults(
    defineProps<{
      moving: FileRow[]
      path: string
      rootName: string
      destinationOptions: { value: string; label?: string; description?: string }[]
      /** Copy that replaces the English defaults, key by key. */
      labels?: Partial<FileBrowserCopy>
    }>(),
    { labels: () => ({}) }
  )

  const emit = defineEmits<{
    move: [event: Event, destination: string]
  }>()

  const open = defineModel<boolean>('open', { default: false })

  const { formatFileSize } = useLocale()

  const copy = computed<FileBrowserCopy>(() => ({ ...FILE_BROWSER_COPY, ...props.labels }))

  const destination = ref('')
  const destinationError = ref('')
  const formEl = ref<HTMLFormElement | null>(null)
  const { enabled: shortcutsEnabled } = useShortcutsEnabled()

  const moveTitle = computed(() => {
    const [only] = props.moving
    return props.moving.length === 1 && only
      ? copy.value.moveTitleOne(only.name)
      : copy.value.moveTitleMany(props.moving.length)
  })
  const moveLabel = computed(() => copy.value.moveLabel(props.moving.length))
  const movingSize = computed(() =>
    formatFileSize(props.moving.reduce((sum, item) => sum + item.bytes, 0))
  )

  const guard = useLeaveGuard(() => destination.value, {
    enabled: () => open.value,
    onDiscard: () => {
      destination.value = ''
      destinationError.value = ''
    }
  })

  watch(
    open,
    (now) => {
      if (!now) return
      destination.value = ''
      destinationError.value = ''
      guard.commit()
    },
    { immediate: true }
  )

  const onOpenChange = async (next: boolean) => {
    if (next || (await guard.confirmLeave())) open.value = next
  }

  const confirmMove = (event: Event) => {
    destinationError.value = destinationProblem(destination.value, props.path, copy.value)
    if (destinationError.value) return
    emit('move', event, normalizeDestination(destination.value))
  }

  useShortcuts({
    keys: 'meta+enter',
    label: () => moveLabel.value,
    group: copy.value.drawerShortcutGroup,
    element: formEl,
    when: () => open.value,
    handler: () => formEl.value?.requestSubmit()
  })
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
          <DrawerTitle>{{ moveTitle }}</DrawerTitle>
          <DrawerDescription>{{
            copy.moveDescription(moving.length, movingSize, path || rootName)
          }}</DrawerDescription>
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
            :aria-label="copy.filesToMove"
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
            <Field.Label>{{ copy.destinationFolder }}</Field.Label>
            <Combobox
              v-model="destination"
              :options="destinationOptions"
              :placeholder="copy.destinationPlaceholder"
              size="large"
              clearable
              @update:model-value="destinationError = ''"
            />
            <Field.Description>{{ copy.destinationDescription }}</Field.Description>
            <Field.Error v-if="destinationError">{{ destinationError }}</Field.Error>
          </Field>
        </form>
      </PanelBody>
      <PanelFooter>
        <Button
          :label="copy.cancel"
          variant="outline"
          size="medium"
          @click="onOpenChange(false)"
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
