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
    taken: string[]
  }>()

  const emit = defineEmits<{
    add: [event: Event, domain: string]
  }>()

  const open = defineModel<boolean>('open', { default: false })

  const domain = ref('')
  const domainError = ref('')
  const HOST = /^(?=.{1,253}$)([a-z0-9]([a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,63}$/

  watch(open, (now) => {
    if (!now) return
    domain.value = ''
    domainError.value = ''
  })

  const problem = (value: string) => {
    if (!value) return 'Enter a domain.'
    if (!HOST.test(value)) return 'Enter a domain such as www.example.com.'
    return props.taken.includes(value) ? 'This resource already answers on this domain.' : ''
  }

  const submit = (event: Event) => {
    const value = domain.value.trim().toLowerCase()
    domainError.value = problem(value)
    if (domainError.value) return
    emit('add', event, value)
    open.value = false
  }

  const { enabled: shortcutsEnabled } = useShortcutsEnabled()
  const contentEl = ref<HTMLElement | null>(null)

  useShortcuts({
    keys: 'meta+enter',
    label: 'Add domain',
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
            <DialogTitle>Add domain</DialogTitle>
            <DialogDescription
              >The resource answers on it once you save and deploy.</DialogDescription
            >
          </div>
        </PanelHeader>
        <PanelBody>
          <form
            novalidate
            @submit.prevent="submit"
          >
            <Field :invalid="!!domainError">
              <Field.Label>Domain</Field.Label>
              <Input
                v-model="domain"
                size="large"
                autocomplete="off"
                placeholder="www.example.com"
                data-autofocus
                @update:model-value="domainError = ''"
              />
              <Field.Error v-if="domainError">{{ domainError }}</Field.Error>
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
              @click="submit"
            >
              Add domain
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
