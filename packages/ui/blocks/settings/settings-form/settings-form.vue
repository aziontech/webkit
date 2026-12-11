<script setup lang="ts">
  import Button from '@aziontech/ui/button'
  import Card from '@aziontech/ui/card'
  import FieldError from '@aziontech/ui/field-error'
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

  import { sampleProfile } from './sample'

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

  export interface SettingsFormProps {
    /** The saved profile; the form opens on it and Discard returns to it. Left out, the sample renders. */
    profile?: SettingsFormProfile
    /** Unsaved edits the form opens with on top of the profile, so it starts dirty. */
    defaultDraft?: Partial<SettingsFormProfile>
    /** The save is in flight: the fieldset and Discard lock and Save spins. */
    loading?: boolean
    /** Why the save failed, shown in the save bar beside Save, which retries; the edits are kept. */
    error?: string
  }

  const props = withDefaults(defineProps<SettingsFormProps>(), {
    profile: undefined,
    defaultDraft: () => ({}),
    loading: false,
    error: ''
  })

  const emit = defineEmits<{
    submit: [event: Event, values: SettingsFormProfile]
    discard: [event: MouseEvent]
  }>()

  const { enabled: shortcutsEnabled } = useShortcutsEnabled()
  const timezones = [
    { label: 'Coordinated Universal Time (UTC)', value: 'utc' },
    { label: 'Pacific Time (Los Angeles)', value: 'america-los_angeles' },
    { label: 'Mountain Time (Denver)', value: 'america-denver' },
    { label: 'Central Time (Chicago)', value: 'america-chicago' },
    { label: 'Eastern Time (New York)', value: 'america-new_york' },
    { label: 'Brasília Time (São Paulo)', value: 'america-sao_paulo' },
    { label: 'Argentina Time (Buenos Aires)', value: 'america-argentina-buenos_aires' },
    { label: 'Greenwich Mean Time (London)', value: 'europe-london' },
    { label: 'Central European Time (Berlin)', value: 'europe-berlin' },
    { label: 'India Standard Time (Kolkata)', value: 'asia-kolkata' },
    { label: 'Singapore Time (Singapore)', value: 'asia-singapore' },
    { label: 'Japan Standard Time (Tokyo)', value: 'asia-tokyo' },
    { label: 'Australian Eastern Time (Sydney)', value: 'australia-sydney' }
  ]
  const labelOf = (list: SelectOptionItem[]) => (value: string) =>
    list.find((option) => option.value === value)?.label ?? ''

  const saved = computed<SettingsFormProfile>(() => props.profile ?? sampleProfile)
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

  const failed = computed(() => props.error !== '' && !props.loading)

  watch(
    () => props.loading,
    (now, before) => {
      if (!before || now) return
      if (props.error) return
      commit()
      submitted.value = false
      toast.success('Profile saved.', { id: SAVE_TOAST })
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
    class="flex flex-1 flex-col"
    aria-labelledby="profile-title"
    novalidate
    @submit.prevent="submit"
  >
    <div class="layout-column-form layout-boundary flex flex-1 flex-col">
      <PageHeader
        title="Profile"
        description="Define and manage personal account preferences."
        size="small"
        title-id="profile-title"
      />

      <fieldset
        class="layout-section-start mx-0 flex min-w-0 flex-col border-0 p-0"
        :disabled="submitting"
      >
        <legend class="sr-only">Profile settings</legend>

        <section class="flex flex-col gap-(--layout-group-gap)">
          <Subheader
            title="General"
            size="small"
          />
          <Card :padded="false">
            <template #default>
              <Item.List>
                <SettingsRow
                  title="Full name"
                  required
                  description="The name shown across your account."
                >
                  <div class="flex w-full items-center justify-end gap-(--spacing-xs)">
                    <div class="flex w-full flex-col gap-(--spacing-xs)">
                      <Input
                        id="full-name"
                        v-model="form.fullName"
                        size="large"
                        :disabled="submitting"
                        class="w-full"
                        aria-label="Full name"
                        required
                        :invalid="submitted && nameEmpty"
                        :aria-describedby="submitted && nameEmpty ? 'full-name-error' : undefined"
                      />
                      <FieldError
                        v-if="submitted && nameEmpty"
                        id="full-name-error"
                        >This field is required.</FieldError
                      >
                    </div>
                  </div>
                </SettingsRow>
                <SettingsRow
                  title="Email"
                  required
                  description="Used for sign-in and notifications."
                >
                  <div class="flex w-full items-center justify-end gap-(--spacing-xs)">
                    <div class="flex w-full flex-col gap-(--spacing-xs)">
                      <Input
                        id="email"
                        v-model="form.email"
                        type="email"
                        size="large"
                        :disabled="submitting"
                        class="w-full"
                        aria-label="Email"
                        required
                        :invalid="submitted && (emailEmpty || emailInvalid)"
                        :aria-describedby="submitted && emailInvalid ? 'email-error' : undefined"
                      />
                      <FieldError
                        v-if="submitted && emailInvalid"
                        id="email-error"
                        >{{
                          emailEmpty ? 'This field is required.' : 'Enter a valid email address.'
                        }}</FieldError
                      >
                    </div>
                  </div>
                </SettingsRow>
              </Item.List>
            </template>
          </Card>
        </section>

        <section class="layout-section-start flex flex-col gap-(--layout-group-gap)">
          <Subheader
            title="Preferences"
            size="small"
          />
          <Card :padded="false">
            <template #default>
              <Item.List>
                <SettingsRow
                  title="Timezone"
                  description="Times across the app are shown in this zone."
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
                        aria-label="Timezone"
                      />
                      <Select.Content />
                    </Select>
                  </div>
                </SettingsRow>
                <SettingsRow
                  title="Language"
                  description="The interface language."
                >
                  <div class="flex w-full items-center justify-end gap-(--spacing-xs)">
                    <LanguageSelect
                      id="profile-language"
                      v-model="form.language"
                      size="large"
                      :disabled="submitting"
                      aria-label="Language"
                      class="w-full"
                    />
                  </div>
                </SettingsRow>
              </Item.List>
            </template>
          </Card>
        </section>

        <section class="layout-section-start flex flex-col gap-(--layout-group-gap)">
          <Subheader
            title="Notifications"
            size="small"
          />
          <Card :padded="false">
            <template #default>
              <Item.List>
                <SettingsRow
                  title="Product updates"
                  description="Occasional emails about new features and changes."
                  variant="compact"
                >
                  <Switch
                    v-model="form.productUpdates"
                    aria-label="Product updates"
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
      enter-active-class="transition-[translate,opacity] duration-moderate-02 ease-productive-entrance motion-reduce:transition-none"
      enter-from-class="translate-y-2 opacity-0"
      leave-active-class="transition-[translate,opacity] duration-fast-02 ease-productive-exit motion-reduce:transition-none"
      leave-to-class="translate-y-2 opacity-0"
    >
      <SaveBar
        v-if="dirty || submitting || failed"
        shortcut="meta+s"
        @save="onSaveShortcut"
      >
        <template v-if="!failed">You have unsaved changes.</template>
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
            <span class="text-label-sm">The profile wasn't saved.</span>
            {{ error }}
          </p>
        </template>
        <template #actions>
          <Button
            type="button"
            label="Discard"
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
            @click="submit"
            :aria-keyshortcuts="shortcutsEnabled ? 'Meta+S Control+S' : undefined"
          >
            Save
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
