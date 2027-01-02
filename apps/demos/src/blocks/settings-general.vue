<script setup lang="ts">
  import Alert from '@aziontech/ui/alert'
  import Button from '@aziontech/ui/button'
  import Card from '@aziontech/ui/card'
  import ConfirmDialog from '@aziontech/ui/confirm-dialog'
  import Kbd from '@aziontech/ui/kbd'
  import PageHeader from '@aziontech/ui/page-header'
  import SaveBar from '@aziontech/ui/save-bar'
  import Skeleton from '@aziontech/ui/skeleton'
  import type { ThemePickerValue } from '@aziontech/ui/theme-picker'
  import { toast } from '@aziontech/ui/toast'
  import { useLeaveGuard } from '@aziontech/ui/use-leave-guard'
  import { useShortcutsEnabled } from '@aziontech/ui/use-shortcuts'
  import { computed, nextTick, reactive, ref, watch } from 'vue'

  import { GENERAL_COPY, type GeneralCopy } from './settings-general.general-copy'
  import { blankGeneralSettings } from './settings-general.general-defaults'
  import AppearanceGroup from './settings-general-appearance-group.vue'
  import OrganizationGroup from './settings-general-organization-group.vue'
  import RegionGroup from './settings-general-region-group.vue'

  /** Copy that replaces the English defaults, key by key. */
  export type SettingsGeneralLabels = Partial<GeneralCopy>

  /** The saved general settings of an organization, and the values a save sends. */
  export interface GeneralSettings {
    /** The organization's name, shown in the switcher and on invoices. */
    organizationName: string
    /** The organization's id; read only. */
    organizationId: string
    /** The organization's website, without the protocol; empty when not set. */
    website: string
    /** The accent color value. */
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
    /** The saved settings; the form opens on them and Discard returns to them. Left out, the form opens blank. */
    settings?: GeneralSettings
    /** Unsaved edits the form opens with on top of the settings, so it starts dirty. */
    defaultDraft?: Partial<GeneralSettings>
    /** The first load is in flight: Skeleton rows stand in for the groups. */
    loading?: boolean
    /** Why the first load failed, shown in a danger Alert with Try again in place of the groups. */
    error?: string
    /** The save is in flight: the fieldset and Discard lock and Save spins. */
    saving?: boolean
    /** Why the save failed, shown in the save bar beside Save, which retries; the edits are kept. */
    saveError?: string
    /** Copy that replaces the English defaults, key by key. */
    labels?: SettingsGeneralLabels
  }

  const props = withDefaults(defineProps<SettingsGeneralProps>(), {
    settings: undefined,
    defaultDraft: () => ({}),
    loading: false,
    error: '',
    saving: false,
    saveError: '',
    labels: () => ({})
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
  const copy = computed<GeneralCopy>(() => ({ ...GENERAL_COPY, ...props.labels }))
  const saved = computed<GeneralSettings>(() => props.settings ?? blankGeneralSettings)
  const form = reactive<GeneralSettings>({ ...saved.value })
  const errors = reactive<GeneralSettingsErrors>({ organizationName: '', website: '' })
  const SAVE_TOAST = 'general-settings-save'
  const domainPattern = /^[a-z0-9-]+(\.[a-z0-9-]+)+(\/\S*)?$/i

  const guard = useLeaveGuard(() => form, {
    onDiscard: (baseline) => Object.assign(form, baseline)
  })
  const { isDirty: dirty, commit, discard: restore } = guard
  const leaveDialog = guard.dialogProps
  const leaveLabels = guard.labels

  Object.assign(form, props.defaultDraft)

  watch(
    () => JSON.stringify(saved.value),
    () => {
      Object.assign(form, saved.value)
      commit()
    }
  )

  const validate = () => {
    errors.organizationName = form.organizationName.trim() ? '' : copy.value.fieldRequired
    const website = form.website.trim()
    errors.website = !website || domainPattern.test(website) ? '' : copy.value.websiteInvalid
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

  const failure = ref(dirty.value ? props.saveError : '')
  const failed = computed(() => failure.value !== '' && dirty.value && !props.saving)

  watch([() => props.saving, () => props.saveError], ([saving, message]) => {
    failure.value = saving || !dirty.value ? '' : message
  })
  watch(dirty, (changed) => {
    if (!changed) failure.value = ''
  })

  watch(
    () => props.saving,
    (now, before) => {
      if (!before || now || props.saveError) return
      commit()
      toast.success(copy.value.settingsSaved, { id: SAVE_TOAST })
    }
  )

  const discard = (event: MouseEvent) => {
    restore()
    Object.assign(errors, { organizationName: '', website: '' })
    emit('discard', event)
  }

  defineExpose({
    /** Asks with the unsaved-changes dialog while the form holds edits; resolves true when the page may be left. */
    confirmLeave: () => guard.confirmLeave()
  })
</script>

<template>
  <form
    class="flex flex-1 flex-col"
    data-block="settings/settings-general"
    aria-labelledby="general-settings-title"
    novalidate
    @submit.prevent="submit"
  >
    <div class="layout-column-form layout-boundary flex flex-1 flex-col">
      <PageHeader
        :title="copy.title"
        :description="copy.description"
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
          :aria-label="copy.loading"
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
                :label="copy.retry"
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
          <legend class="sr-only">{{ copy.legend }}</legend>
          <OrganizationGroup
            :form="form"
            :errors="errors"
            :saving="saving"
            :labels="labels"
          />
          <AppearanceGroup
            v-model:theme="theme"
            v-model:keyboard-shortcuts="keyboardShortcuts"
            :labels="labels"
          />
          <RegionGroup
            :form="form"
            :saving="saving"
            :labels="labels"
          />
        </fieldset>
      </Transition>
    </div>

    <Transition
      enter-active-class="transition duration-moderate-02 ease-productive-entrance motion-reduce:transition-none"
      enter-from-class="translate-y-2 opacity-0"
      leave-active-class="transition duration-fast-02 ease-productive-exit motion-reduce:transition-none"
      leave-to-class="translate-y-2 opacity-0"
    >
      <SaveBar
        v-if="dirty || saving"
        shortcut="meta+s"
        @save="submit"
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
            <span class="text-label-md">{{ copy.settingsNotSaved }}</span>
            {{ failure }}
          </p>
        </template>
        <template #actions>
          <Button
            type="button"
            :label="copy.discard"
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

    <ConfirmDialog v-bind="leaveDialog">
      <template #actions>
        <Button
          :label="leaveLabels.keepEditing"
          variant="ghost"
          size="medium"
          data-autofocus
          @click="guard.keepEditing"
        />
        <Button
          :label="leaveLabels.discard"
          variant="danger"
          size="medium"
          @click="guard.discardAndLeave"
        />
      </template>
    </ConfirmDialog>
  </form>
</template>
