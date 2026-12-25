<script setup lang="ts">
  import Button from '@aziontech/ui/button'
  import DrawerContent from '@aziontech/ui/drawer-content'
  import DrawerDescription from '@aziontech/ui/drawer-description'
  import Drawer from '@aziontech/ui/drawer-root'
  import DrawerTitle from '@aziontech/ui/drawer-title'
  import Field from '@aziontech/ui/field'
  import Input from '@aziontech/ui/input'
  import Kbd from '@aziontech/ui/kbd'
  import PanelBody from '@aziontech/ui/panel-body'
  import PanelFooter from '@aziontech/ui/panel-footer'
  import PanelHeader from '@aziontech/ui/panel-header'
  import {
    toAriaKeyshortcuts,
    useShortcuts,
    useShortcutsEnabled
  } from '@aziontech/ui/use-shortcuts'
  import { computed, ref, watch } from 'vue'

  import { FILE_BROWSER_COPY, type FileBrowserCopy } from './view-file-browser.file-browser-copy'

  const props = withDefaults(
    defineProps<{
      path: string
      rootName: string
      creating: boolean
      error: string
      /** Copy that replaces the English defaults, key by key. */
      labels?: Partial<FileBrowserCopy>
    }>(),
    { labels: () => ({}) }
  )

  const emit = defineEmits<{
    create: [event: Event, name: string]
  }>()

  const open = defineModel<boolean>('open', { default: false })

  const copy = computed<FileBrowserCopy>(() => ({ ...FILE_BROWSER_COPY, ...props.labels }))

  const name = ref('')
  const nameError = ref('')

  watch(open, (now) => {
    if (!now) return
    name.value = ''
    nameError.value = ''
  })

  watch(
    () => props.creating,
    (now, before) => {
      if (!before || now) return
      if (props.error) nameError.value = props.error
      else open.value = false
    }
  )

  const { enabled: shortcutsEnabled } = useShortcutsEnabled()
  const contentEl = ref<HTMLElement | null>(null)

  const submit = (event: Event) => {
    if (props.creating) return
    const value = name.value.trim().replace(/\/$/, '')
    if (!value) nameError.value = copy.value.folderNameMissing
    else if (value.includes('/')) nameError.value = copy.value.folderNameSlash
    else nameError.value = ''
    if (!nameError.value) emit('create', event, value)
  }

  useShortcuts({
    keys: 'meta+enter',
    label: copy.value.createFolder,
    group: copy.value.drawerShortcutGroup,
    element: contentEl,
    when: () => open.value,
    handler: (event) => submit(event)
  })
</script>

<template>
  <Drawer
    v-model:open="open"
    size="medium"
  >
    <DrawerContent>
      <div
        ref="contentEl"
        class="contents"
      >
        <PanelHeader class="w-full">
          <div class="flex min-w-0 flex-col gap-(--spacing-2xs)">
            <DrawerTitle>{{ copy.newFolderTitle }}</DrawerTitle>
            <DrawerDescription>{{ copy.newFolderDescription(path || rootName) }}</DrawerDescription>
          </div>
        </PanelHeader>
        <PanelBody>
          <form
            novalidate
            @submit.prevent="submit"
          >
            <fieldset
              class="m-0 min-w-0 border-0 p-0"
              :disabled="creating"
            >
              <Field
                required
                :invalid="!!nameError"
              >
                <Field.Label>{{ copy.folderName }}</Field.Label>
                <Input
                  v-model="name"
                  size="large"
                  autocomplete="off"
                  :placeholder="copy.folderNamePlaceholder"
                  data-autofocus
                  @update:model-value="nameError = ''"
                />
                <Field.Error v-if="nameError">{{ nameError }}</Field.Error>
              </Field>
            </fieldset>
          </form>
        </PanelBody>
        <PanelFooter>
          <div class="flex w-full justify-end gap-(--spacing-xs)">
            <Button
              :label="copy.cancel"
              variant="outline"
              size="medium"
              :disabled="creating"
              @click="open = false"
            />
            <Button
              variant="primary"
              size="medium"
              :loading="creating"
              :aria-keyshortcuts="shortcutsEnabled ? toAriaKeyshortcuts('meta+enter') : undefined"
              @click="submit"
            >
              {{ copy.createFolder }}
              <Kbd
                meta
                key-name="enter"
                size="small"
                aria-hidden="true"
              />
            </Button>
          </div>
        </PanelFooter>
      </div>
    </DrawerContent>
  </Drawer>
</template>
