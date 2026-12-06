<script setup lang="ts">
  import Button from '@aziontech/ui/button'
  import DialogContent from '@aziontech/ui/dialog-content'
  import DialogDescription from '@aziontech/ui/dialog-description'
  import Dialog from '@aziontech/ui/dialog-root'
  import DialogTitle from '@aziontech/ui/dialog-title'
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
  import { ref, watch } from 'vue'

  const props = defineProps<{
    path: string
    rootName: string
    creating: boolean
    error: string
  }>()

  const emit = defineEmits<{
    create: [event: Event, name: string]
  }>()

  const open = defineModel<boolean>('open', { default: false })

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
    if (!value) nameError.value = 'Enter a folder name.'
    else if (value.includes('/')) nameError.value = "A folder name can't contain a slash."
    else nameError.value = ''
    if (!nameError.value) emit('create', event, value)
  }

  useShortcuts({
    keys: 'meta+enter',
    label: 'Create folder',
    group: 'Dialog',
    element: contentEl,
    when: () => open.value,
    handler: (event) => submit(event)
  })
</script>

<template>
  <Dialog
    v-model:open="open"
    size="small"
  >
    <DialogContent>
      <div
        ref="contentEl"
        class="contents"
      >
        <PanelHeader class="w-full">
          <div class="flex min-w-0 flex-col gap-(--spacing-2xs)">
            <DialogTitle>New folder</DialogTitle>
            <DialogDescription>Created in {{ path || rootName }}.</DialogDescription>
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
              <Field :invalid="!!nameError">
                <Field.Label>Folder name</Field.Label>
                <Input
                  v-model="name"
                  size="large"
                  autocomplete="off"
                  placeholder="images"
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
              label="Cancel"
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
              Create folder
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
    </DialogContent>
  </Dialog>
</template>
