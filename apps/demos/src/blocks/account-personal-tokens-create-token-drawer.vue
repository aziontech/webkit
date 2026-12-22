<script setup lang="ts">
  import Alert from '@aziontech/ui/alert'
  import Button from '@aziontech/ui/button'
  import ConfirmDialog from '@aziontech/ui/confirm-dialog'
  import DatePickerRoot from '@aziontech/ui/date-picker-root'
  import DrawerContent from '@aziontech/ui/drawer-content'
  import Drawer from '@aziontech/ui/drawer-root'
  import DrawerTitle from '@aziontech/ui/drawer-title'
  import Field from '@aziontech/ui/field'
  import FieldDescription from '@aziontech/ui/field-description'
  import Input from '@aziontech/ui/input'
  import Kbd from '@aziontech/ui/kbd'
  import MultiSelect from '@aziontech/ui/multi-select'
  import PanelBody from '@aziontech/ui/panel-body'
  import PanelFooter from '@aziontech/ui/panel-footer'
  import PanelHeader from '@aziontech/ui/panel-header'
  import Select from '@aziontech/ui/select'
  import SettingsGroup from '@aziontech/ui/settings-group'
  import Textarea from '@aziontech/ui/textarea'
  import { useLeaveGuard } from '@aziontech/ui/use-leave-guard'
  import {
    toAriaKeyshortcuts,
    useShortcuts,
    useShortcutsEnabled
  } from '@aziontech/ui/use-shortcuts'
  import { computed, nextTick, reactive, ref, watch } from 'vue'

  import { PERSONAL_TOKENS_COPY, type PersonalTokensCopy } from './account-personal-tokens.personal-tokens-copy'
  import type {
    PersonalTokensCreateValues,
    PersonalTokensScopeField
  } from './account-personal-tokens.vue'

  export interface CreateTokenDrawerProps {
    /** The create request is in flight. */
    submitting: boolean
    /** Why the create request failed. */
    error: string
    /** Scope fields added under a Scope group. */
    scopeFields: PersonalTokensScopeField[]
    /** The names already in use, to refuse a duplicate. */
    names: string[]
    /** Formats the expiry date in the hint. */
    formatDate: (date: Date) => string
    /** The moment a number of days from now. */
    daysFrom: (days: number) => Date
    /** The token can be revoked later; false says Delete is what ends it. */
    revocable?: boolean
    /** Copy that replaces the English defaults, key by key. */
    labels?: Partial<PersonalTokensCopy>
  }

  const props = withDefaults(defineProps<CreateTokenDrawerProps>(), {
    revocable: true,
    labels: () => ({})
  })

  const emit = defineEmits<{ create: [event: Event, values: PersonalTokensCreateValues] }>()

  const open = defineModel<boolean>('open', { required: true })

  const copy = computed<PersonalTokensCopy>(() => ({ ...PERSONAL_TOKENS_COPY, ...props.labels }))

  const { enabled: shortcutsEnabled } = useShortcutsEnabled()

  const DAY = 86_400_000
  const CUSTOM_EXPIRY = 'custom'
  const expiryOptions = computed(() => [
    { value: '7', label: copy.value.expiry7Days },
    { value: '30', label: copy.value.expiry30Days },
    { value: '60', label: copy.value.expiry60Days },
    { value: '90', label: copy.value.expiry90Days },
    { value: '365', label: copy.value.expiry1Year },
    { value: CUSTOM_EXPIRY, label: copy.value.expiryCustom }
  ])
  const expiryLabel = (value: string) =>
    expiryOptions.value.find((option) => option.value === value)?.label ?? ''

  const form = reactive<{
    name: string
    description: string
    expiresIn: string
    expiresAt: Date | null
  }>({ name: '', description: '', expiresIn: '30', expiresAt: null })
  const errors = reactive({ name: '', expiresAt: '' })
  const scopes = ref<Record<string, string[]>>({})
  const scopeErrors = ref<Record<string, string>>({})
  const expiresAtEl = ref<InstanceType<typeof DatePickerRoot> | null>(null)
  const formEl = ref<HTMLFormElement | null>(null)
  const customExpiry = computed(() => form.expiresIn === CUSTOM_EXPIRY)
  const earliestExpiry = computed(() => props.daysFrom(0))
  const expiryMoment = computed(() =>
    customExpiry.value ? form.expiresAt : props.daysFrom(Number(form.expiresIn))
  )
  const expiryHint = computed(() =>
    customExpiry.value
      ? copy.value.expiryCustomHint
      : copy.value.expiryHint(props.formatDate(props.daysFrom(Number(form.expiresIn))))
  )

  const leaveGuard = useLeaveGuard(() => ({ form, scopes: scopes.value }), {
    enabled: () => open.value && !props.submitting,
    onDiscard: (baseline) => {
      Object.assign(form, baseline.form)
      scopes.value = baseline.scopes
    }
  })
  const requestOpen = async (next: boolean) => {
    if (next) open.value = true
    else if (await leaveGuard.confirmLeave()) open.value = false
  }

  const submitted = ref(false)
  watch(open, (now) => {
    if (!now) return
    submitted.value = props.submitting
    Object.assign(form, { name: '', description: '', expiresIn: '30', expiresAt: null })
    errors.name = ''
    errors.expiresAt = ''
    scopes.value = Object.fromEntries(props.scopeFields.map((field) => [field.id, []]))
    scopeErrors.value = {}
    leaveGuard.commit()
  })

  const focusById = (id: string) => nextTick(() => document.getElementById(id)?.focus())

  const submit = (event: Event) => {
    if (props.submitting) return
    const name = form.name.trim()
    if (!name) errors.name = copy.value.required
    else if (props.names.some((other) => other.toLowerCase() === name.toLowerCase())) {
      errors.name = copy.value.nameTaken
    } else errors.name = ''
    const now = props.daysFrom(0).getTime()
    const expiresAt = expiryMoment.value
    if (!expiresAt) errors.expiresAt = copy.value.expiresAtRequired
    else if (expiresAt.getTime() <= now) errors.expiresAt = copy.value.expiresAtPast
    else errors.expiresAt = ''
    scopeErrors.value = Object.fromEntries(
      props.scopeFields
        .filter((field) => field.required && !scopes.value[field.id]?.length)
        .map((field) => [field.id, copy.value.scopeRequired(field.label)])
    )
    if (errors.name) {
      focusById('token-name')
      return
    }
    if (!expiresAt || errors.expiresAt) {
      nextTick(() => expiresAtEl.value?.focus())
      return
    }
    const firstScope = Object.keys(scopeErrors.value)[0]
    if (firstScope) {
      focusById(`token-scope-${firstScope}`)
      return
    }
    submitted.value = true
    emit('create', event, {
      name,
      description: form.description.trim(),
      expiresInDays: Math.ceil((expiresAt.getTime() - now) / DAY),
      expiresAt,
      scopes: Object.fromEntries(
        props.scopeFields.map((field) => [field.id, [...(scopes.value[field.id] ?? [])]])
      )
    })
  }

  useShortcuts({
    keys: 'meta+enter',
    label: copy.value.createToken,
    group: copy.value.shortcutGroup,
    element: formEl,
    when: () => open.value && !props.submitting,
    handler: () => formEl.value?.requestSubmit()
  })
</script>

<template>
  <Drawer
    :open="open"
    size="large"
    side="end"
    @update:open="requestOpen"
  >
    <DrawerContent>
      <form
        ref="formEl"
        class="flex min-h-0 flex-1 flex-col"
        :aria-label="copy.createToken"
        novalidate
        @submit.prevent="submit"
      >
        <PanelHeader class="w-full">
          <div class="flex min-w-0 flex-col gap-(--spacing-2xs)">
            <DrawerTitle>{{ copy.createToken }}</DrawerTitle>
            <p class="text-body-sm text-(--text-muted)">
              {{ revocable ? copy.drawerDescription : copy.drawerDescriptionDeleteOnly }}
            </p>
          </div>
        </PanelHeader>

        <PanelBody>
          <Alert
            v-if="error && submitted"
            class="mb-(--spacing-lg)"
            severity="danger"
            :title="copy.createFailed"
            :label="error"
          />
          <fieldset
            class="m-0 flex min-w-0 flex-col border-0 p-0"
            :disabled="submitting"
          >
            <legend class="sr-only">{{ copy.createToken }}</legend>
            <SettingsGroup
              :label="copy.general"
              :hint="copy.generalHint"
            >
              <div class="flex w-full min-w-0 flex-col gap-(--spacing-lg)">
                <Field
                  required
                  :invalid="!!errors.name"
                >
                  <Field.Label for="token-name">{{ copy.nameField }}</Field.Label>
                  <Input
                    id="token-name"
                    v-model="form.name"
                    :placeholder="copy.namePlaceholder"
                    autocomplete="off"
                    @update:model-value="errors.name = ''"
                  />
                  <Field.Description>{{ errors.name || copy.nameHint }}</Field.Description>
                </Field>
                <Field>
                  <Field.Label for="token-description">{{ copy.descriptionField }}</Field.Label>
                  <Textarea
                    id="token-description"
                    v-model="form.description"
                    :rows="3"
                  />
                </Field>
              </div>
            </SettingsGroup>
            <SettingsGroup
              :label="copy.expiration"
              :hint="copy.expirationHint"
            >
              <Field>
                <Field.Label for="token-expiry">{{ copy.expiresIn }}</Field.Label>
                <Select
                  :options="expiryOptions"
                  v-model="form.expiresIn"
                  size="large"
                  class="w-full"
                  :display-value="expiryLabel"
                >
                  <Select.Trigger
                    id="token-expiry"
                    aria-describedby="token-expiry-hint"
                  />
                  <Select.Content />
                </Select>
                <FieldDescription id="token-expiry-hint">{{ expiryHint }}</FieldDescription>
              </Field>
              <Field
                v-if="customExpiry"
                required
                :invalid="!!errors.expiresAt"
              >
                <Field.Label>{{ copy.expiresAt }}</Field.Label>
                <DatePickerRoot
                  ref="expiresAtEl"
                  v-model="form.expiresAt"
                  show-time
                  size="large"
                  :min="earliestExpiry"
                  @update:model-value="errors.expiresAt = ''"
                />
                <Field.Error v-if="errors.expiresAt">{{ errors.expiresAt }}</Field.Error>
              </Field>
            </SettingsGroup>
            <SettingsGroup
              v-if="scopeFields.length"
              :label="copy.scope"
              :hint="copy.scopeHint"
            >
              <div class="flex w-full min-w-0 flex-col gap-(--spacing-lg)">
                <Field
                  v-for="field in scopeFields"
                  :key="field.id"
                  :required="field.required"
                  :invalid="!!scopeErrors[field.id]"
                >
                  <Field.Label :for="`token-scope-${field.id}`">{{ field.label }}</Field.Label>
                  <MultiSelect
                    v-model="scopes[field.id]"
                    :options="field.options"
                    :placeholder="field.placeholder"
                    size="large"
                    class="w-full"
                  >
                    <MultiSelect.Trigger
                      :id="`token-scope-${field.id}`"
                      :aria-label="field.label"
                    />
                    <MultiSelect.Content />
                  </MultiSelect>
                  <Field.Description v-if="!scopeErrors[field.id] && field.description">{{
                    field.description
                  }}</Field.Description>
                  <Field.Error v-if="scopeErrors[field.id]">{{
                    scopeErrors[field.id]
                  }}</Field.Error>
                </Field>
              </div>
            </SettingsGroup>
          </fieldset>
        </PanelBody>

        <PanelFooter>
          <Button
            :label="copy.cancel"
            variant="outline"
            size="medium"
            type="button"
            :disabled="submitting"
            @click="requestOpen(false)"
          />
          <Button
            variant="primary"
            size="medium"
            type="submit"
            :loading="submitting"
            :aria-keyshortcuts="shortcutsEnabled ? toAriaKeyshortcuts('meta+enter') : undefined"
          >
            {{ copy.createToken }}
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
