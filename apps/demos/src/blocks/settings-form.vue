<script setup lang="ts">
  import Button from '@aziontech/ui/button'
  import Card from '@aziontech/ui/card'
  import Field from '@aziontech/ui/field'
  import Input from '@aziontech/ui/input'
  import Item from '@aziontech/ui/item'
  import Kbd from '@aziontech/ui/kbd'
  import LanguageSelect from '@aziontech/ui/language-select'
  import PageHeader from '@aziontech/ui/page-header'
  import SaveBar from '@aziontech/ui/save-bar'
  import Select, { type SelectOptionItem } from '@aziontech/ui/select'
  import SettingsRow from '@aziontech/ui/settings-row'
  import Subheader from '@aziontech/ui/subheader'
  import Switch from '@aziontech/ui/switch'
  import { toast } from '@aziontech/ui/toast'
  import { useShortcutsEnabled } from '@aziontech/ui/use-shortcuts'
  import { useUnsavedChanges } from '@aziontech/ui/use-unsaved-changes'
  import { computed, nextTick, reactive, ref, watch } from 'vue'

  import { FORM_COPY, type FormCopy } from './settings-form.form-copy'

  /** The saved profile, and the values a save sends. */
  export interface SettingsFormProfile {
    /** The name shown across the account. */
    fullName: string
    /** Sign-in and notification address. */
    email: string
    /** Timezone option value. */
    timezone: string
    /** Interface language option value. */
    language: string
    /** Occasional product emails. */
    productUpdates: boolean
  }

  const blankProfile: SettingsFormProfile = {
    fullName: '',
    email: '',
    timezone: 'utc',
    language: 'en',
    productUpdates: false
  }

  export type SettingsFormLabels = Partial<FormCopy>

  export interface SettingsFormProps {
    /** The saved profile; the form opens on it and Discard returns to it. Left out, the form opens blank. */
    profile?: SettingsFormProfile
    /** Unsaved edits the form opens with on top of the profile, so it starts dirty. */
    defaultDraft?: Partial<SettingsFormProfile>
    /** The save is in flight: the fieldset and Discard lock and Save spins. */
    loading?: boolean
    /** Why the save failed, shown in the save bar beside Save, which retries; the edits are kept. */
    error?: string
    /** Copy that replaces the English defaults, key by key. */
    labels?: SettingsFormLabels
  }

  const props = withDefaults(defineProps<SettingsFormProps>(), {
    profile: undefined,
    defaultDraft: () => ({}),
    loading: false,
    error: '',
    labels: () => ({})
  })

  const emit = defineEmits<{
    submit: [event: Event, values: SettingsFormProfile]
    discard: [event: MouseEvent]
  }>()

  const { enabled: shortcutsEnabled } = useShortcutsEnabled()
  const copy = computed<FormCopy>(() => ({ ...FORM_COPY, ...props.labels }))
  const timezones = computed(() => [
    { label: copy.value.timezoneUtc, value: 'utc' },
    { label: copy.value.timezoneLosAngeles, value: 'america-los_angeles' },
    { label: copy.value.timezoneDenver, value: 'america-denver' },
    { label: copy.value.timezoneChicago, value: 'america-chicago' },
    { label: copy.value.timezoneNewYork, value: 'america-new_york' },
    { label: copy.value.timezoneSaoPaulo, value: 'america-sao_paulo' },
    { label: copy.value.timezoneBuenosAires, value: 'america-argentina-buenos_aires' },
    { label: copy.value.timezoneLondon, value: 'europe-london' },
    { label: copy.value.timezoneBerlin, value: 'europe-berlin' },
    { label: copy.value.timezoneKolkata, value: 'asia-kolkata' },
    { label: copy.value.timezoneSingapore, value: 'asia-singapore' },
    { label: copy.value.timezoneTokyo, value: 'asia-tokyo' },
    { label: copy.value.timezoneSydney, value: 'australia-sydney' }
  ])
  const labelOf = (list: SelectOptionItem[]) => (value: string) =>
    list.find((option) => option.value === value)?.label ?? ''

  const saved = computed<SettingsFormProfile>(() => props.profile ?? blankProfile)
  const form = reactive<SettingsFormProfile>({ ...saved.value })
  const SAVE_TOAST = 'profile-save'
  const submitted = ref(false)
  const submitting = computed(() => props.loading)

  const {
    isDirty: dirty,
    commit,
    discard: restore
  } = useUnsavedChanges(() => form, {
    onDiscard: (baseline) => Object.assign(form, baseline)
  })

  Object.assign(form, props.defaultDraft)

  watch(
    () => JSON.stringify(saved.value),
    () => {
      Object.assign(form, saved.value)
      commit()
    }
  )

  const nameEmpty = computed(() => !form.fullName.trim())
  const emailEmpty = computed(() => !form.email.trim())
  const emailInvalid = computed(() => !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(form.email.trim()))
  const isValid = computed(() => !nameEmpty.value && !emailInvalid.value)

  const submit = (event: Event) => {
    if (submitting.value) return
    submitted.value = true
    if (!isValid.value) {
      nextTick(() => document.getElementById(nameEmpty.value ? 'full-name' : 'email')?.focus())
      return
    }
    toast.dismiss(SAVE_TOAST)
    emit('submit', event, { ...form })
  }

  const onSaveShortcut = (event: KeyboardEvent) => {
    if (!dirty.value || submitting.value) return
    submit(event)
  }

  const failure = ref(dirty.value ? props.error : '')
  const failed = computed(() => failure.value !== '' && dirty.value && !props.loading)

  watch([() => props.loading, () => props.error], ([saving, message]) => {
    failure.value = saving || !dirty.value ? '' : message
  })
  watch(dirty, (changed) => {
    if (!changed) failure.value = ''
  })

  watch(
    () => props.loading,
    (now, before) => {
      if (!before || now) return
      if (props.error) return
      commit()
      submitted.value = false
      toast.success(copy.value.profileSaved, { id: SAVE_TOAST })
    }
  )

  const discard = (event: MouseEvent) => {
    restore()
    submitted.value = false
    emit('discard', event)
  }
</script>

<template>
  <form
    data-block="settings/settings-form"
    class="flex flex-1 flex-col"
    aria-labelledby="profile-title"
    novalidate
    @submit.prevent="submit"
  >
    <div class="layout-column-form layout-boundary flex flex-1 flex-col">
      <PageHeader
        :title="copy.title"
        :description="copy.description"
        size="small"
        title-id="profile-title"
      />

      <fieldset
        class="layout-section-start mx-0 flex min-w-0 flex-col gap-(--layout-section-gap) border-0 p-0"
        :disabled="submitting"
      >
        <legend class="sr-only">{{ copy.profileSettings }}</legend>

        <section class="flex flex-col gap-(--layout-group-gap)">
          <Subheader
            :title="copy.general"
            size="small"
          />
          <Card :padded="false">
            <template #default>
              <Item.List>
                <SettingsRow
                  :title="copy.fullName"
                  required
                  :description="copy.fullNameDescription"
                >
                  <Field :invalid="submitted && nameEmpty">
                    <Input
                      id="full-name"
                      v-model="form.fullName"
                      size="large"
                      :disabled="submitting"
                      class="w-full"
                      :aria-label="copy.fullName"
                      required
                    />
                    <Field.Error v-if="submitted && nameEmpty">{{
                      copy.fieldRequired
                    }}</Field.Error>
                  </Field>
                </SettingsRow>
                <SettingsRow
                  :title="copy.email"
                  required
                  :description="copy.emailDescription"
                >
                  <Field :invalid="submitted && (emailEmpty || emailInvalid)">
                    <Input
                      id="email"
                      v-model="form.email"
                      type="email"
                      size="large"
                      :disabled="submitting"
                      class="w-full"
                      :aria-label="copy.email"
                      required
                    />
                    <Field.Error v-if="submitted && emailInvalid">{{
                      emailEmpty ? copy.fieldRequired : copy.emailInvalid
                    }}</Field.Error>
                  </Field>
                </SettingsRow>
              </Item.List>
            </template>
          </Card>
        </section>

        <section class="flex flex-col gap-(--layout-group-gap)">
          <Subheader
            :title="copy.preferences"
            size="small"
          />
          <Card :padded="false">
            <template #default>
              <Item.List>
                <SettingsRow
                  :title="copy.timezone"
                  :description="copy.timezoneDescription"
                >
                  <div class="flex w-full items-center justify-end gap-(--spacing-xs)">
                    <Select
                      :options="timezones"
                      v-model="form.timezone"
                      size="large"
                      :disabled="submitting"
                      class="w-full"
                      :display-value="labelOf(timezones)"
                    >
                      <Select.Trigger
                        id="profile-timezone"
                        :aria-label="copy.timezone"
                      />
                      <Select.Content />
                    </Select>
                  </div>
                </SettingsRow>
                <SettingsRow
                  :title="copy.language"
                  :description="copy.languageDescription"
                >
                  <div class="flex w-full items-center justify-end gap-(--spacing-xs)">
                    <LanguageSelect
                      id="profile-language"
                      v-model="form.language"
                      size="large"
                      :disabled="submitting"
                      :aria-label="copy.language"
                      class="w-full"
                    />
                  </div>
                </SettingsRow>
              </Item.List>
            </template>
          </Card>
        </section>

        <section class="flex flex-col gap-(--layout-group-gap)">
          <Subheader
            :title="copy.notifications"
            size="small"
          />
          <Card :padded="false">
            <template #default>
              <Item.List>
                <SettingsRow
                  :title="copy.productUpdates"
                  :description="copy.productUpdatesDescription"
                  variant="compact"
                >
                  <Switch
                    v-model="form.productUpdates"
                    :aria-label="copy.productUpdates"
                    :disabled="submitting"
                  />
                </SettingsRow>
              </Item.List>
            </template>
          </Card>
        </section>
      </fieldset>
    </div>

    <Transition
      enter-active-class="transition duration-moderate-02 ease-productive-entrance motion-reduce:transition-none"
      enter-from-class="translate-y-2 opacity-0"
      leave-active-class="transition duration-fast-02 ease-productive-exit motion-reduce:transition-none"
      leave-to-class="translate-y-2 opacity-0"
    >
      <SaveBar
        v-if="dirty || submitting"
        shortcut="meta+s"
        @save="onSaveShortcut"
      >
        <template v-if="!failed">{{ copy.unsavedChanges }}</template>
        <template
          v-if="failed"
          #leading
        >
          <i
            class="az az-circle-alert mt-0.5 shrink-0 text-body-sm text-(--danger-mark)"
            aria-hidden="true"
          />
          <p
            role="alert"
            class="min-w-0 text-body-sm text-(--text-default)"
          >
            <span class="text-label-md">{{ copy.profileNotSaved }}</span>
            {{ failure }}
          </p>
        </template>
        <template #actions>
          <Button
            type="button"
            :label="copy.discard"
            variant="outline"
            size="medium"
            :disabled="submitting || !dirty"
            @click="discard"
          />
          <Button
            variant="primary"
            size="medium"
            :loading="submitting"
            :disabled="!dirty"
            :aria-keyshortcuts="shortcutsEnabled ? 'Meta+S Control+S' : undefined"
            @click="submit"
          >
            {{ copy.save }}
            <span
              v-if="shortcutsEnabled"
              class="pointer-coarse:hidden"
              aria-hidden="true"
              data-testid="shortcut-hint"
            >
              <Kbd
                meta
                size="small"
                >S</Kbd
              >
            </span>
          </Button>
        </template>
      </SaveBar>
    </Transition>
  </form>
</template>
