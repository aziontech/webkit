<script setup lang="ts">
  import Alert from '@aziontech/ui/alert'
  import Button from '@aziontech/ui/button'
  import ConfirmDialog from '@aziontech/ui/confirm-dialog'
  import DrawerContent from '@aziontech/ui/drawer-content'
  import DrawerDescription from '@aziontech/ui/drawer-description'
  import Drawer from '@aziontech/ui/drawer-root'
  import DrawerTitle from '@aziontech/ui/drawer-title'
  import Field from '@aziontech/ui/field'
  import Kbd from '@aziontech/ui/kbd'
  import PanelBody from '@aziontech/ui/panel-body'
  import PanelFooter from '@aziontech/ui/panel-footer'
  import PanelHeader from '@aziontech/ui/panel-header'
  import PasswordInput from '@aziontech/ui/password-input'
  import { useEntryFocus } from '@aziontech/ui/use-entry-focus'
  import { useLeaveGuard } from '@aziontech/ui/use-leave-guard'
  import {
    toAriaKeyshortcuts,
    useShortcuts,
    useShortcutsEnabled
  } from '@aziontech/ui/use-shortcuts'
  import { computed, nextTick, ref, useId, watch } from 'vue'

  import { API_KEY_COPY, type ApiKeyCopy } from './settings-api-key.api-key-copy'
  import type { SettingsApiKeyProvider, SettingsApiKeySavedKey } from './settings-api-key.vue'

  export interface KeyDrawerProps {
    /** The provider the key is for; left out, the drawer has nothing to show. */
    provider?: SettingsApiKeyProvider
    /** The key it replaces; left out, the drawer adds a first key. */
    saved?: SettingsApiKeySavedKey
    /** The save is in flight: the field locks and the submit button spins. */
    saving?: boolean
    /** Why the save failed, shown above the field. */
    error?: string
    /** Where the key is kept, shown under the field. */
    storageNote: string
    /** Copy that replaces the English defaults, key by key. */
    labels?: Partial<ApiKeyCopy>
  }

  const props = withDefaults(defineProps<KeyDrawerProps>(), {
    provider: undefined,
    saved: undefined,
    saving: false,
    error: '',
    labels: () => ({})
  })

  const emit = defineEmits<{
    submit: [event: Event, key: string]
  }>()

  const open = defineModel<boolean>('open', { default: false })
  const draft = defineModel<string>('apiKey', { default: '' })

  const copy = computed<ApiKeyCopy>(() => ({ ...API_KEY_COPY, ...props.labels }))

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
  const submitLabel = computed(() => (props.saved ? copy.value.replaceKey : copy.value.saveKey))

  const leaveGuard = useLeaveGuard(() => draft.value, {
    enabled: () => open.value && !props.saving,
    onDiscard: () => {
      draft.value = ''
    }
  })

  const requestOpen = async (next: boolean) => {
    if (next) open.value = true
    else if (!props.saving && (await leaveGuard.confirmLeave())) open.value = false
  }

  const { focusUnlessTouch } = useEntryFocus()

  const onOpen = (fresh: boolean) => {
    if (fresh) draft.value = ''
    submitted.value = false
    leaveGuard.commit()
    nextTick(() => focusUnlessTouch(() => keyInputEl.value?.focus()))
  }

  watch(open, (now) => {
    if (now) onOpen(true)
  })
  if (open.value) onOpen(false)

  useShortcuts({
    keys: 'meta+enter',
    label: () => submitLabel.value,
    group: () => copy.value.shortcutGroup,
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
  <Drawer
    :open="open"
    side="end"
    size="medium"
    :dismissible="!saving"
    :closable="!saving"
    @update:open="requestOpen"
  >
    <DrawerContent>
      <form
        ref="formEl"
        class="flex min-h-0 flex-1 flex-col"
        :aria-label="saved ? copy.replaceKeyFor(name) : copy.addKeyFor(name)"
        novalidate
        @submit.prevent="onSubmit"
      >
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
            <DrawerTitle>{{ saved ? copy.replaceKeyFor(name) : copy.addKeyFor(name) }}</DrawerTitle>
          </div>
        </PanelHeader>
        <PanelBody>
          <div class="flex flex-col gap-(--spacing-md)">
            <DrawerDescription>
              <template v-if="saved">
                {{ copy.replacesBefore }}
                <bdi
                  dir="ltr"
                  class="text-body-code-sm text-(--text-default)"
                  >{{ saved.masked }}</bdi
                >
                {{ copy.replacesAfter }}
              </template>
              <template v-else>{{ copy.pasteKey(name) }}</template>
            </DrawerDescription>
            <Alert
              v-if="error"
              severity="danger"
              size="small"
              :title="copy.saveFailedTitle"
              :label="error"
            />
            <Field :invalid="showRequired">
              <Field.Label
                :for="fieldId"
                required
                >{{ copy.apiKeyTitle }}</Field.Label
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
                >{{ copy.keyRequired }}</Field.Error
              >
            </Field>
          </div>
        </PanelBody>
        <PanelFooter>
          <Button
            type="button"
            :label="copy.cancel"
            variant="outline"
            size="medium"
            :disabled="saving"
            @click="requestOpen(false)"
          />
          <Button
            type="submit"
            variant="primary"
            size="medium"
            :loading="saving"
            :aria-keyshortcuts="shortcutsEnabled ? toAriaKeyshortcuts('meta+enter') : undefined"
          >
            {{ submitLabel }}
            <Kbd
              meta
              key-name="enter"
              size="small"
              aria-hidden="true"
            />
          </Button>
        </PanelFooter>
      </form>
    </DrawerContent>
  </Drawer>
  <ConfirmDialog
    v-bind="leaveGuard.dialogProps.value"
    data-testid="unsaved-changes-dialog"
  >
    <template #actions>
      <Button
        :label="leaveGuard.labels.value.keepEditing"
        variant="ghost"
        size="medium"
        data-autofocus
        @click="leaveGuard.keepEditing"
      />
      <Button
        :label="leaveGuard.labels.value.discard"
        variant="danger"
        size="medium"
        @click="leaveGuard.discardAndLeave"
      />
    </template>
  </ConfirmDialog>
</template>
