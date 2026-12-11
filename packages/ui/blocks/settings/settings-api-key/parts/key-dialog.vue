<script setup lang="ts">
  import Alert from '@aziontech/ui/alert'
  import Button from '@aziontech/ui/button'
  import DialogContent from '@aziontech/ui/dialog-content'
  import DialogDescription from '@aziontech/ui/dialog-description'
  import Dialog from '@aziontech/ui/dialog-root'
  import DialogTitle from '@aziontech/ui/dialog-title'
  import Field from '@aziontech/ui/field'
  import Kbd from '@aziontech/ui/kbd'
  import PanelBody from '@aziontech/ui/panel-body'
  import PanelFooter from '@aziontech/ui/panel-footer'
  import PanelHeader from '@aziontech/ui/panel-header'
  import PasswordInput from '@aziontech/ui/password-input'
  import {
    toAriaKeyshortcuts,
    useShortcuts,
    useShortcutsEnabled
  } from '@aziontech/ui/use-shortcuts'
  import { computed, nextTick, ref, useId, watch } from 'vue'

  import type { SettingsApiKeyProvider, SettingsApiKeySavedKey } from '../settings-api-key.vue'

  export interface KeyDialogProps {
    /** The provider the key is for; left out, the dialog has nothing to show. */
    provider?: SettingsApiKeyProvider
    /** The key it replaces; left out, the dialog adds a first key. */
    saved?: SettingsApiKeySavedKey
    /** The save is in flight: the field locks and Save key spins. */
    saving?: boolean
    /** Why the save failed, shown above the field. */
    error?: string
    /** Where the key is kept, shown under the field. */
    storageNote: string
  }

  const props = withDefaults(defineProps<KeyDialogProps>(), {
    provider: undefined,
    saved: undefined,
    saving: false,
    error: ''
  })

  const emit = defineEmits<{
    submit: [event: Event, key: string]
  }>()

  const open = defineModel<boolean>('open', { default: false })
  const draft = defineModel<string>('apiKey', { default: '' })

  const fieldId = useId()
  const noteId = useId()
  const errorId = useId()
  const submitted = ref(false)
  const keyInputEl = ref<InstanceType<typeof PasswordInput> | null>(null)
  const formEl = ref<HTMLFormElement | null>(null)
  const { enabled: shortcutsEnabled } = useShortcutsEnabled()

  const draftEmpty = computed(() => !draft.value.trim())
  const showRequired = computed(() => submitted.value && draftEmpty.value)
  const name = computed(() => props.provider?.label ?? '')

  watch(open, (now) => {
    if (!now) return
    draft.value = ''
    submitted.value = false
    nextTick(() => keyInputEl.value?.focus())
  })

  useShortcuts({
    keys: 'meta+enter',
    label: 'Save key',
    group: 'Dialog',
    element: formEl,
    when: () => open.value && !props.saving,
    handler: () => formEl.value?.requestSubmit()
  })

  const onSubmit = (event: Event) => {
    if (props.saving) return
    submitted.value = true
    if (draftEmpty.value) {
      keyInputEl.value?.focus()
      return
    }
    emit('submit', event, draft.value.trim())
  }
</script>

<template>
  <Dialog
    v-model:open="open"
    size="medium"
    :dismissible="!saving"
  >
    <DialogContent>
      <PanelHeader class="w-full">
        <div class="flex min-w-0 items-center gap-(--spacing-sm)">
          <span
            v-if="provider"
            class="flex size-10 shrink-0 items-center justify-center rounded-(--shape-control) border border-(--border-default) bg-(--bg-surface-raised)"
          >
            <i
              :class="provider.icon"
              class="text-heading-xs leading-none text-(--text-default)"
              aria-hidden="true"
            />
          </span>
          <div class="flex min-w-0 flex-col gap-(--spacing-2xs)">
            <DialogTitle>{{ saved ? `Replace ${name} key` : `Add ${name} key` }}</DialogTitle>
            <DialogDescription>
              <template v-if="saved">
                The new key replaces
                <bdi
                  dir="ltr"
                  class="text-label-code-sm text-(--text-default)"
                  >{{ saved.masked }}</bdi
                >
                as soon as you save it.
              </template>
              <template v-else>Paste a key you created in your {{ name }} account.</template>
            </DialogDescription>
          </div>
        </div>
      </PanelHeader>
      <PanelBody>
        <form
          :id="`${fieldId}-form`"
          ref="formEl"
          class="flex flex-col gap-(--spacing-md)"
          novalidate
          @submit.prevent="onSubmit"
        >
          <Alert
            v-if="error"
            severity="danger"
            size="small"
            title="The key wasn't saved."
            :label="error"
          />
          <Field :invalid="showRequired">
            <Field.Label
              :for="fieldId"
              required
              >API key</Field.Label
            >
            <PasswordInput
              :id="fieldId"
              ref="keyInputEl"
              v-model="draft"
              monospace
              autocomplete="off"
              required
              :invalid="showRequired"
              :disabled="saving"
              :aria-describedby="showRequired ? `${noteId} ${errorId}` : noteId"
            />
            <Field.Description :id="noteId">{{ storageNote }}</Field.Description>
            <Field.Error
              v-if="showRequired"
              :id="errorId"
              >Enter an API key.</Field.Error
            >
          </Field>
        </form>
      </PanelBody>
      <PanelFooter>
        <div class="flex w-full justify-end gap-(--spacing-xs)">
          <Button
            label="Cancel"
            variant="outline"
            size="medium"
            :disabled="saving"
            @click="open = false"
          />
          <Button
            type="submit"
            :form="`${fieldId}-form`"
            variant="primary"
            size="medium"
            :loading="saving"
            :aria-keyshortcuts="shortcutsEnabled ? toAriaKeyshortcuts('meta+enter') : undefined"
          >
            {{ saved ? 'Replace key' : 'Save key' }}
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
