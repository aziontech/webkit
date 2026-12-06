<script setup lang="ts">
  import Alert from '@aziontech/ui/alert'
  import Button from '@aziontech/ui/button'
  import CopyButton from '@aziontech/ui/copy-button'
  import DialogContent from '@aziontech/ui/dialog-content'
  import DialogDescription from '@aziontech/ui/dialog-description'
  import Dialog from '@aziontech/ui/dialog-root'
  import DialogTitle from '@aziontech/ui/dialog-title'
  import Field from '@aziontech/ui/field'
  import PanelBody from '@aziontech/ui/panel-body'
  import PanelFooter from '@aziontech/ui/panel-footer'
  import PanelHeader from '@aziontech/ui/panel-header'
  import PasswordInput from '@aziontech/ui/password-input'
  import { computed, ref, useId } from 'vue'

  export interface SecretOnceProps {
    /** The dialog title, naming what to copy: `Copy your new token`. */
    title: string
    /** One sentence under the title: what is ready and that this is the only time it shows. */
    description: string
    /** The field label and the copy button's subject: `Token`, `Secret access key`. */
    label: string
    /** The secret, shown in full this once. */
    value: string
    /** The warning that it cannot be shown again, and what to do if it is lost. */
    warning: string
    /** The acknowledgement before closing; after a copy it reads Done. */
    acknowledgeLabel?: string
    /** The secret field's id; a generated one when left out. */
    fieldId?: string
  }

  const props = withDefaults(defineProps<SecretOnceProps>(), {
    acknowledgeLabel: 'I copied it',
    fieldId: undefined
  })

  const emit = defineEmits<{
    close: [event: MouseEvent]
  }>()

  const open = defineModel<boolean>('open', { required: true })

  const generatedId = useId()
  const inputId = computed(() => props.fieldId ?? generatedId)
  const copied = ref(false)
  const acknowledge = (event: MouseEvent) => {
    open.value = false
    copied.value = false
    emit('close', event)
  }
</script>

<template>
  <Dialog
    :open="open"
    size="medium"
    :dismissible="false"
    :closable="false"
  >
    <DialogContent>
      <PanelHeader class="w-full">
        <DialogTitle>{{ title }}</DialogTitle>
      </PanelHeader>
      <PanelBody>
        <div class="flex flex-col gap-(--spacing-md)">
          <DialogDescription>{{ description }}</DialogDescription>
          <Alert
            severity="warning"
            size="small"
            :label="warning"
          />
          <Field>
            <Field.Label :for="inputId">{{ label }}</Field.Label>
            <div class="flex min-w-0 items-center gap-(--spacing-xs)">
              <div class="min-w-0 grow">
                <PasswordInput
                  :id="inputId"
                  :model-value="value"
                  readonly
                  autocomplete="off"
                  class="w-full"
                />
              </div>
              <CopyButton
                :value="value"
                variant="outline"
                size="large"
                :aria-label="`Copy ${label.toLowerCase()}`"
                :copied-label="`${label} copied`"
                @copy="copied = true"
              />
            </div>
            <p
              v-if="copied"
              class="text-body-xs text-(--text-muted)"
              aria-hidden="true"
            >
              Copied to the clipboard.
            </p>
          </Field>
        </div>
      </PanelBody>
      <PanelFooter>
        <div class="flex w-full justify-end">
          <Button
            :label="copied ? 'Done' : acknowledgeLabel"
            variant="primary"
            size="medium"
            @click="acknowledge"
          />
        </div>
      </PanelFooter>
    </DialogContent>
  </Dialog>
</template>
