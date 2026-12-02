<script setup>
  import Button from '@aziontech/ui/button'
  import Dialog from '@aziontech/ui/dialog'
  import Field from '@aziontech/ui/field'
  import Input from '@aziontech/ui/input'
  import Kbd from '@aziontech/ui/kbd'
  import {
    toAriaKeyshortcuts,
    useShortcuts,
    useShortcutsEnabled
  } from '@aziontech/ui/use-shortcuts'
  import { ref } from 'vue'

  const open = ref(false)
  const name = ref('')
  const formEl = ref(null)
  const { enabled: shortcutsEnabled } = useShortcutsEnabled()

  const rename = () => {
    open.value = false
  }

  useShortcuts({
    keys: 'meta+enter',
    label: 'Rename',
    group: 'Dialog',
    element: formEl,
    when: () => open.value,
    handler: () => formEl.value?.requestSubmit()
  })
</script>

<template>
  <Dialog
    v-model:open="open"
    dismissible
    size="medium"
  >
    <Dialog.Trigger>
      <Button
        label="Rename application"
        variant="primary"
      />
    </Dialog.Trigger>
    <Dialog.Content>
      <form
        ref="formEl"
        class="flex min-h-0 flex-1 flex-col"
        aria-label="Rename application"
        @submit.prevent="rename"
      >
        <Dialog.Header class="w-full">
          <Dialog.Title>Rename application</Dialog.Title>
        </Dialog.Header>
        <Dialog.Body>
          <div class="flex flex-col gap-(--spacing-md)">
            <Dialog.Description>
              The new name shows in the console and in the API. URLs and domains do not change.
            </Dialog.Description>
            <Field>
              <Field.Label>Name</Field.Label>
              <Input
                v-model="name"
                name="name"
                autocomplete="off"
              />
            </Field>
          </div>
        </Dialog.Body>
        <Dialog.Footer>
          <div class="flex w-full flex-col gap-(--spacing-sm) md:flex-row md:justify-end">
            <Button
              type="button"
              label="Cancel"
              variant="outline"
              @click="open = false"
            />
            <Button
              type="submit"
              variant="primary"
              :aria-keyshortcuts="shortcutsEnabled ? toAriaKeyshortcuts('meta+enter') : undefined"
            >
              Rename
              <Kbd
                meta
                key-name="enter"
                size="small"
                aria-hidden="true"
              />
            </Button>
          </div>
        </Dialog.Footer>
      </form>
    </Dialog.Content>
  </Dialog>
</template>
