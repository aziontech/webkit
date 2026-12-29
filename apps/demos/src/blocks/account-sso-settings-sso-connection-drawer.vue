<script setup lang="ts">
  import Alert from '@aziontech/ui/alert'
  import Button from '@aziontech/ui/button'
  import ConfirmDialog from '@aziontech/ui/confirm-dialog'
  import CopyText from '@aziontech/ui/copy-text'
  import DrawerContent from '@aziontech/ui/drawer-content'
  import DrawerDescription from '@aziontech/ui/drawer-description'
  import Drawer from '@aziontech/ui/drawer-root'
  import DrawerTitle from '@aziontech/ui/drawer-title'
  import Field from '@aziontech/ui/field'
  import Input from '@aziontech/ui/input'
  import Kbd from '@aziontech/ui/kbd'
  import KeyValueList from '@aziontech/ui/key-value-list'
  import PanelBody from '@aziontech/ui/panel-body'
  import PanelFooter from '@aziontech/ui/panel-footer'
  import PanelHeader from '@aziontech/ui/panel-header'
  import PasswordInput from '@aziontech/ui/password-input'
  import RadioGroup from '@aziontech/ui/radio-group'
  import SettingsGroup from '@aziontech/ui/settings-group'
  import Textarea from '@aziontech/ui/textarea'
  import { useLeaveGuard } from '@aziontech/ui/use-leave-guard'
  import {
    toAriaKeyshortcuts,
    useShortcuts,
    useShortcutsEnabled
  } from '@aziontech/ui/use-shortcuts'
  import { focusFirstInvalid } from '@aziontech/ui/utils/focus-invalid'
  import { computed, reactive, ref, useId, watch } from 'vue'

  import { DETAIL_FIELDS, errorsOf, formFrom, valueOf } from './account-sso-settings.sso-form'
  import { SSO_SETTINGS_COPY, type SsoSettingsCopy } from './account-sso-settings.sso-settings-copy'
  import type {
    SsoSettingsConnection,
    SsoSettingsSaveValue,
    SsoSettingsServiceProvider
  } from './account-sso-settings.vue'

  export interface SsoConnectionDrawerProps {
    /** The saved identity provider; null sets up a new one. */
    connection: SsoSettingsConnection | null
    /** The saved email domain. */
    domain: string
    /** The values to copy to the identity provider. */
    serviceProvider: SsoSettingsServiceProvider | null
    /** The save is in flight: the form locks and Save spins. */
    saving: boolean
    /** Why the save failed; the form is kept. */
    error: string
    /** Copy that replaces the English defaults, key by key. */
    labels?: Partial<SsoSettingsCopy>
  }

  const props = withDefaults(defineProps<SsoConnectionDrawerProps>(), { labels: () => ({}) })

  const emit = defineEmits<{
    submit: [event: Event, value: SsoSettingsSaveValue]
  }>()

  const open = defineModel<boolean>('open', { default: false })

  const copy = computed<SsoSettingsCopy>(() => ({ ...SSO_SETTINGS_COPY, ...props.labels }))
  const baseId = useId()
  const formEl = ref<HTMLFormElement | null>(null)
  const submitted = ref(false)
  const form = reactive(formFrom(props.connection, props.domain))
  const { enabled: shortcutsEnabled } = useShortcutsEnabled()

  const title = computed(() => (props.connection ? copy.value.editTitle : copy.value.setUpTitle))
  const secretSaved = computed(
    () => Boolean(props.connection?.secretSaved) && props.connection?.protocol === 'oidc'
  )
  const errors = computed<Record<string, string>>(() =>
    submitted.value ? errorsOf(form, copy.value, secretSaved.value) : {}
  )
  const idOf = (field: string) => `${baseId}-${field}`

  const given = computed(() => {
    const values = props.serviceProvider
    if (!values) return []
    return form.protocol === 'saml'
      ? [
          { key: 'acsUrl', label: copy.value.acsUrl, value: values.acsUrl },
          { key: 'spEntityId', label: copy.value.spEntityId, value: values.entityId }
        ]
      : [{ key: 'redirectUri', label: copy.value.redirectUri, value: values.redirectUri }]
  })

  const leaveGuard = useLeaveGuard(() => form, {
    enabled: () => open.value && !props.saving,
    onDiscard: (baseline) => Object.assign(form, baseline)
  })
  const requestOpen = async (next: boolean) => {
    if (next) open.value = true
    else if (!props.saving && (await leaveGuard.confirmLeave())) open.value = false
  }

  watch(
    open,
    (isOpen) => {
      if (!isOpen) return
      Object.assign(form, formFrom(props.connection, props.domain))
      submitted.value = false
      leaveGuard.commit()
    },
    { immediate: true }
  )

  const onSubmit = (event: Event) => {
    if (props.saving) return
    submitted.value = true
    if (Object.values(errors.value).some(Boolean)) {
      void focusFirstInvalid(formEl.value)
      return
    }
    emit('submit', event, valueOf(form))
  }

  useShortcuts({
    keys: 'meta+enter',
    label: () => copy.value.save,
    group: () => copy.value.shortcutGroup,
    element: formEl,
    when: () => open.value && !props.saving,
    handler: () => formEl.value?.requestSubmit()
  })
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
        :aria-label="title"
        novalidate
        @submit.prevent="onSubmit"
      >
        <PanelHeader class="w-full">
          <div class="flex min-w-0 flex-col gap-(--spacing-2xs)">
            <DrawerTitle>{{ title }}</DrawerTitle>
            <DrawerDescription>{{ copy.drawerDescription }}</DrawerDescription>
          </div>
        </PanelHeader>
        <PanelBody>
          <div
            v-if="error"
            class="mb-(--spacing-md)"
          >
            <Alert
              severity="danger"
              :title="copy.saveFailedTitle"
              :label="error"
            />
          </div>
          <fieldset
            class="m-0 flex min-w-0 flex-col border-0 p-0"
            :disabled="saving"
          >
            <legend class="sr-only">{{ title }}</legend>
            <SettingsGroup :label="copy.generalSection">
              <div class="flex min-w-0 flex-col gap-(--layout-group-gap)">
                <Field
                  required
                  :invalid="Boolean(errors.name)"
                >
                  <Field.Label :for="idOf('name')">{{ copy.nameLabel }}</Field.Label>
                  <Input
                    :id="idOf('name')"
                    v-model="form.name"
                    size="large"
                    autocomplete="off"
                  />
                  <Field.Description>{{ copy.nameHelp }}</Field.Description>
                  <Field.Error v-if="errors.name">{{ errors.name }}</Field.Error>
                </Field>
                <Field
                  required
                  :invalid="Boolean(errors.domain)"
                >
                  <Field.Label :for="idOf('domain')">{{ copy.domainFieldLabel }}</Field.Label>
                  <Input
                    :id="idOf('domain')"
                    v-model="form.domain"
                    size="large"
                    dir="ltr"
                    autocomplete="off"
                    :spellcheck="false"
                    :placeholder="copy.domainPlaceholder"
                  />
                  <Field.Description>{{ copy.domainFieldHelp }}</Field.Description>
                  <Field.Error v-if="errors.domain">{{ errors.domain }}</Field.Error>
                </Field>
              </div>
            </SettingsGroup>

            <SettingsGroup :label="copy.protocolSection">
              <RadioGroup
                v-model="form.protocol"
                variant="card"
                :name="idOf('protocol')"
                :aria-label="copy.protocolSection"
                :disabled="saving"
              >
                <RadioGroup.Item
                  value="saml"
                  :description="copy.protocolSamlDescription"
                  >{{ copy.protocolSaml }}</RadioGroup.Item
                >
                <RadioGroup.Item
                  value="oidc"
                  :description="copy.protocolOidcDescription"
                  >{{ copy.protocolOidc }}</RadioGroup.Item
                >
              </RadioGroup>
            </SettingsGroup>

            <SettingsGroup :label="copy.giveSection">
              <KeyValueList
                v-if="given.length"
                :aria-label="copy.giveSection"
              >
                <KeyValueList.Item
                  v-for="entry in given"
                  :key="entry.key"
                  :label="entry.label"
                >
                  <CopyText
                    :value="entry.value"
                    :aria-label="copy.copyValue(entry.label)"
                    wrap-lines
                  />
                </KeyValueList.Item>
              </KeyValueList>
              <p
                v-else
                class="text-body-sm text-(--text-muted)"
              >
                {{ copy.valuesAfterSave }}
              </p>
            </SettingsGroup>

            <SettingsGroup :label="copy.takeSection">
              <div class="flex min-w-0 flex-col gap-(--layout-group-gap)">
                <Field
                  v-for="detail in DETAIL_FIELDS[form.protocol]"
                  :key="detail.field"
                  required
                  :invalid="Boolean(errors[detail.field])"
                >
                  <Field.Label :for="idOf(detail.field)">{{ copy[detail.labelKey] }}</Field.Label>
                  <Textarea
                    v-if="detail.kind === 'certificate'"
                    :id="idOf(detail.field)"
                    v-model="form.details[detail.field]"
                    monospace
                    dir="ltr"
                    :spellcheck="false"
                    :placeholder="copy.certificatePlaceholder"
                  />
                  <Input
                    v-else
                    :id="idOf(detail.field)"
                    v-model="form.details[detail.field]"
                    size="large"
                    dir="ltr"
                    autocomplete="off"
                    :spellcheck="false"
                    :inputmode="detail.kind === 'url' ? 'url' : undefined"
                  />
                  <Field.Description v-if="detail.helpKey">{{
                    copy[detail.helpKey]
                  }}</Field.Description>
                  <Field.Error v-if="errors[detail.field]">{{ errors[detail.field] }}</Field.Error>
                </Field>
                <Field
                  v-if="form.protocol === 'oidc'"
                  :required="!secretSaved"
                  :invalid="Boolean(errors.clientSecret)"
                >
                  <Field.Label :for="idOf('client-secret')">{{ copy.clientSecret }}</Field.Label>
                  <PasswordInput
                    :id="idOf('client-secret')"
                    v-model="form.clientSecret"
                    monospace
                    size="large"
                    autocomplete="off"
                  />
                  <Field.Description>{{
                    secretSaved ? copy.clientSecretKept : copy.clientSecretHelp
                  }}</Field.Description>
                  <Field.Error v-if="errors.clientSecret">{{ errors.clientSecret }}</Field.Error>
                </Field>
              </div>
            </SettingsGroup>
          </fieldset>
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
            {{ copy.save }}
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
