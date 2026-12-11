<script setup lang="ts">
  import Button from '@aziontech/ui/button'
  import Card from '@aziontech/ui/card'
  import ConfirmDialog from '@aziontech/ui/confirm-dialog'
  import Item from '@aziontech/ui/item'
  import Kbd from '@aziontech/ui/kbd'
  import PageHeader from '@aziontech/ui/page-header'
  import SaveBar from '@aziontech/ui/save-bar'
  import SettingsRow from '@aziontech/ui/settings-row'
  import Subheader from '@aziontech/ui/subheader'
  import Switch from '@aziontech/ui/switch'
  import { toast } from '@aziontech/ui/toast'
  import { useShortcutsEnabled } from '@aziontech/ui/use-shortcuts'
  import { useUnsavedChanges } from '@aziontech/ui/use-unsaved-changes'
  import { computed, reactive, watch } from 'vue'
  import { onBeforeRouteLeave } from 'vue-router'

  import { sampleProfile } from './settings-form.sample'

  /** The saved profile, and the values a save sends. */
  export interface SettingsFormProfile {
    /** The name shown across the account. */
    fullName: string
    /** Sign-in and notification address. */
    email: string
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

  const saved = computed<SettingsFormProfile>(() => props.profile ?? sampleProfile)
  const form = reactive<SettingsFormProfile>({ ...saved.value })
  const SAVE_TOAST = 'preferences-save'
  const submitting = computed(() => props.loading)

  const { enabled: shortcutsEnabled } = useShortcutsEnabled()
  const guard = useUnsavedChanges(() => form, {
    onDiscard: (baseline) => Object.assign(form, baseline)
  })
  const { isDirty: dirty, commit, discard: restore } = guard
  const leaveDialog = guard.dialogProps
  const leaveLabels = guard.labels

  onBeforeRouteLeave(() => guard.confirmLeave())

  Object.assign(form, props.defaultDraft)

  watch(
    () => JSON.stringify(saved.value),
    () => {
      Object.assign(form, saved.value)
      commit()
    }
  )

  const submit = (event: Event) => {
    if (submitting.value) return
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
      toast.success('Preferences saved.', { id: SAVE_TOAST })
    }
  )

  const discard = (event: MouseEvent) => {
    restore()
    emit('discard', event)
  }
</script>

<template>
  <form
    class="flex flex-1 flex-col"
    aria-labelledby="preferences-title"
    novalidate
    @submit.prevent="submit"
  >
    <div class="layout-column-form layout-boundary flex flex-1 flex-col">
      <PageHeader
        title="Preferences"
        description="Choose the emails you get about your account. Language, time zone and theme are in General."
        size="small"
        title-id="preferences-title"
      />

      <fieldset
        class="layout-section-start mx-0 flex min-w-0 flex-col border-0 p-0"
        :disabled="submitting"
      >
        <legend class="sr-only">Preferences</legend>

        <section class="flex flex-col gap-(--layout-group-gap)">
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

    <ConfirmDialog v-bind="leaveDialog">
      <template #actions>
        <Button
          :label="leaveLabels.keepEditing"
          variant="ghost"
          size="medium"
          @click="guard.keepEditing"
        />
        <Button
          :label="leaveLabels.discard"
          variant="outline"
          size="medium"
          @click="guard.discardAndLeave"
        />
      </template>
    </ConfirmDialog>
  </form>
</template>
