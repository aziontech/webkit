<script setup lang="ts">
  import Alert from '@aziontech/ui/alert'
  import Button from '@aziontech/ui/button'
  import Card from '@aziontech/ui/card'
  import Kbd from '@aziontech/ui/kbd'
  import PageHeader from '@aziontech/ui/page-header'
  import SaveBar from '@aziontech/ui/save-bar'
  import Skeleton from '@aziontech/ui/skeleton'
  import type { ThemePickerValue } from '@aziontech/ui/theme-picker'
  import { toast } from '@aziontech/ui/toast'
  import { useShortcutsEnabled } from '@aziontech/ui/use-shortcuts'
  import { useUnsavedChanges } from '@aziontech/ui/use-unsaved-changes'
  import { computed, nextTick, reactive, watch } from 'vue'

  import AppearanceGroup from './parts/appearance-group.vue'
  import OrganizationGroup from './parts/organization-group.vue'
  import RegionGroup from './parts/region-group.vue'
  import { sampleGeneralSettings } from './sample'

  /** The saved general settings of an organization, and the values a save sends. */
  export interface GeneralSettings {
    /** The organization's name, shown in the switcher and on invoices. */
    organizationName: string
    /** The organization's id; read only. */
    organizationId: string
    /** The organization's website, without the protocol; empty when not set. */
    website: string
    /** The accent colour value. */
    accentColor: string
    /** The console language, a BCP 47 tag. */
    language: string
    /** The IANA time zone times are shown in. */
    timezone: string
    /** The date format value: month-day-year, day-month-year or year-month-day. */
    dateFormat: string
    /** The first day of the week: sunday, monday or saturday. */
    weekStart: string
  }

  /** The message under each field that a save checks; empty when the field is fine. */
  export interface GeneralSettingsErrors {
    /** Organization name is empty. */
    organizationName: string
    /** Website is not a domain. */
    website: string
  }

  export interface SettingsGeneralProps {
    /** The saved settings; the form opens on them and Discard returns to them. Left out, the sample renders. */
    settings?: GeneralSettings
    /** Unsaved edits the form opens with on top of the settings, so it starts dirty. */
    defaultDraft?: Partial<GeneralSettings>
    /** The first load is in flight: Skeleton rows stand in for the groups. */
    loading?: boolean
    /** Why the first load failed, shown in a danger Alert with Retry in place of the groups. */
    error?: string
    /** The save is in flight: the fieldset and Discard lock and Save spins. */
    saving?: boolean
    /** Why the save failed, shown in the save bar beside Save, which retries; the edits are kept. */
    saveError?: string
  }

  const props = withDefaults(defineProps<SettingsGeneralProps>(), {
    settings: undefined,
    defaultDraft: () => ({}),
    loading: false,
    error: '',
    saving: false,
    saveError: ''
  })

  const emit = defineEmits<{
    submit: [event: Event, values: GeneralSettings]
    retry: [event: MouseEvent]
    discard: [event: MouseEvent]
  }>()

  /** The theme of this browser; applied on change, outside Save. */
  const theme = defineModel<ThemePickerValue>('theme', { default: 'system' })
  /** Keyboard shortcuts on or off for this browser; applied on change, outside Save. */
  const keyboardShortcuts = defineModel<boolean>('keyboardShortcuts', { default: true })

  const { enabled: shortcutsEnabled } = useShortcutsEnabled()
  const saved = computed<GeneralSettings>(() => props.settings ?? sampleGeneralSettings)
  const form = reactive<GeneralSettings>({ ...saved.value })
  const errors = reactive<GeneralSettingsErrors>({ organizationName: '', website: '' })
  const SAVE_TOAST = 'general-settings-save'
  const domainPattern = /^[a-z0-9-]+(\.[a-z0-9-]+)+(\/\S*)?$/i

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

  const validate = () => {
    errors.organizationName = form.organizationName.trim() ? '' : 'This field is required.'
    const website = form.website.trim()
    errors.website =
      !website || domainPattern.test(website) ? '' : 'Enter a domain, such as example.com.'
    return !(errors.organizationName || errors.website)
  }

  const submit = (event: Event) => {
    if (props.saving || !dirty.value) return
    if (!validate()) {
      const first = errors.organizationName ? 'organizationName' : 'website'
      nextTick(() => document.getElementById(`general-${first}`)?.focus())
      return
    }
    toast.dismiss(SAVE_TOAST)
    emit('submit', event, { ...form })
  }

  const failed = computed(() => props.saveError !== '' && !props.saving)

  watch(
    () => props.saving,
    (now, before) => {
      if (!before || now || props.saveError) return
      commit()
      toast.success('Settings saved.', { id: SAVE_TOAST })
    }
  )

  const discard = (event: MouseEvent) => {
    restore()
    Object.assign(errors, { organizationName: '', website: '' })
    emit('discard', event)
  }
</script>

<template>
  <form
    class="flex flex-1 flex-col"
    aria-labelledby="general-settings-title"
    novalidate
    @submit.prevent="submit"
  >
    <div class="layout-column-form layout-boundary flex flex-1 flex-col">
      <PageHeader
        title="General"
        description="Name the organization, choose how the console looks, and set its language, time zone and date format."
        size="small"
        title-id="general-settings-title"
      />
      <Transition
        mode="out-in"
        enter-active-class="animate-content-enter motion-reduce:animate-none"
      >
        <div
          v-if="loading"
          class="layout-section-start flex min-w-0 flex-col gap-(--layout-section-gap)"
          role="status"
          aria-busy="true"
          aria-label="Loading the general settings"
        >
          <Card
            v-for="group in 3"
            :key="group"
          >
            <template #default>
              <div class="flex flex-col gap-(--spacing-md)">
                <Skeleton
                  v-for="row in 3"
                  :key="row"
                  height="2.5rem"
                />
              </div>
            </template>
          </Card>
        </div>
        <div
          v-else-if="error"
          class="layout-section-start"
        >
          <Alert severity="danger">
            {{ error }}
            <template #actions>
              <Button
                type="button"
                label="Retry"
                variant="secondary"
                size="small"
                @click="emit('retry', $event)"
              />
            </template>
          </Alert>
        </div>
        <fieldset
          v-else
          class="layout-section-start mx-0 flex min-w-0 flex-col border-0 p-0"
          :disabled="saving"
        >
          <legend class="sr-only">General settings</legend>
          <OrganizationGroup
            :form="form"
            :errors="errors"
            :saving="saving"
          />
          <AppearanceGroup
            v-model:theme="theme"
            v-model:keyboard-shortcuts="keyboardShortcuts"
          />
          <RegionGroup
            :form="form"
            :saving="saving"
          />
        </fieldset>
      </Transition>
    </div>

    <Transition
      enter-active-class="transition-[translate,opacity] duration-moderate-02 ease-productive-entrance motion-reduce:transition-none"
      enter-from-class="translate-y-2 opacity-0"
      leave-active-class="transition-[translate,opacity] duration-fast-02 ease-productive-exit motion-reduce:transition-none"
      leave-to-class="translate-y-2 opacity-0"
    >
      <SaveBar
        v-if="dirty || saving || failed"
        shortcut="meta+s"
        @save="submit"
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
            <span class="text-label-sm">The settings weren't saved.</span>
            {{ saveError }}
          </p>
        </template>
        <template #actions>
          <Button
            type="button"
            label="Discard"
            variant="outline"
            size="medium"
            :disabled="saving || !dirty"
            @click="discard"
          />
          <Button
            type="submit"
            variant="primary"
            size="medium"
            :loading="saving"
            :disabled="!dirty"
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
