<script setup lang="ts">
  import Alert from '@aziontech/ui/alert'
  import Button from '@aziontech/ui/button'
  import Card from '@aziontech/ui/card'
  import ConfirmDialog from '@aziontech/ui/confirm-dialog'
  import Item from '@aziontech/ui/item'
  import Kbd from '@aziontech/ui/kbd'
  import PageHeader from '@aziontech/ui/page-header'
  import SaveBar from '@aziontech/ui/save-bar'
  import SettingsGroup from '@aziontech/ui/settings-group'
  import SettingsRow from '@aziontech/ui/settings-row'
  import Skeleton from '@aziontech/ui/skeleton'
  import Switch from '@aziontech/ui/switch'
  import { useShortcutsEnabled } from '@aziontech/ui/use-shortcuts'
  import { computed, nextTick, reactive, ref, watch } from 'vue'

  import { FORM_COPY, type FormCopy } from './settings-form.form-copy'
  import {
    type ProfileAccountErrors,
    type ProfileAccountForm,
    sampleProfileAccount
  } from './settings-form.sample'
  import { useCardSave } from './settings-form.use-card-save'
  import ProfileAddressGroup from './settings-form-profile-address-group.vue'
  import ProfileAppearanceGroup from './settings-form-profile-appearance-group.vue'
  import ProfileCompanyGroup from './settings-form-profile-company-group.vue'
  import ProfileGeneralGroup from './settings-form-profile-general-group.vue'
  import ProfileSourceControlGroup from './settings-form-profile-source-control-group.vue'

  export interface ProfileProps {
    /** The saved account; the form opens on it and Discard returns to it. Left out, the sample renders. */
    profile?: ProfileAccountForm
    /** The first load is in flight: Skeleton rows stand in for the sections. */
    loading?: boolean
    /** Why the first load failed, shown in a danger Alert with Retry in place of the sections. */
    error?: string
    /** The save is in flight: the fieldset and Discard lock and Save spins. */
    saving?: boolean
    /** Why the save failed, shown in the error toast with Retry; the edits are kept. */
    saveError?: string
    /** The account deletion is in flight; the dialog closes when it ends. */
    deleting?: boolean
    /** Copy that replaces the English defaults, key by key. */
    labels?: Partial<FormCopy>
  }

  const props = withDefaults(defineProps<ProfileProps>(), {
    profile: () => sampleProfileAccount,
    loading: false,
    error: '',
    saving: false,
    saveError: '',
    deleting: false,
    labels: () => ({})
  })

  const emit = defineEmits<{
    submit: [event: Event, values: ProfileAccountForm]
    retry: [event: MouseEvent]
    delete: [event: Event]
  }>()

  const { enabled: shortcutsEnabled } = useShortcutsEnabled()
  const copy = computed<FormCopy>(() => ({ ...FORM_COPY, ...props.labels }))
  const form = reactive<ProfileAccountForm>({ ...props.profile })
  const errors = reactive<ProfileAccountErrors>({ accountName: '', billingEmails: '' })
  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

  const validate = () => {
    const emails = form.billingEmails
      .split(';')
      .map((value) => value.trim())
      .filter(Boolean)
    errors.accountName = form.accountName.trim() ? '' : copy.value.fieldRequired
    errors.billingEmails = !emails.length
      ? copy.value.fieldRequired
      : emails.every((value) => emailPattern.test(value))
        ? ''
        : copy.value.billingEmailsInvalid
    return !(errors.accountName || errors.billingEmails)
  }

  const {
    dirty,
    baseline,
    discard: restore,
    submitting: saving,
    submit: save,
    guard
  } = useCardSave({
    id: 'profile',
    values: form,
    saved: () => props.profile,
    loading: () => props.saving,
    error: () => props.saveError,
    savedMessage: () => copy.value.profileSaved,
    failedMessage: () => copy.value.profileNotSaved,
    retryLabel: () => copy.value.retry,
    valid: validate,
    onInvalid: () => {
      const first = errors.accountName ? 'accountName' : 'billingEmails'
      nextTick(() => document.getElementById(`profile-${first}`)?.focus())
    },
    onSubmit: (event, values) => emit('submit', event, values)
  })

  const deleteOpen = ref(false)
  const savedName = computed(() => baseline.value.accountName)
  const openDelete = () => {
    deleteOpen.value = true
  }
  const confirmDelete = (event: Event) => {
    if (props.deleting) return
    emit('delete', event)
  }
  watch(
    () => props.deleting,
    (now, before) => {
      if (before && !now) deleteOpen.value = false
    }
  )

  const discard = () => {
    restore()
    Object.assign(errors, { accountName: '', billingEmails: '' })
  }

  const leaveDialog = guard.dialogProps
  const leaveLabels = guard.labels

  defineExpose({
    /** Asks with the unsaved-changes dialog while the form holds edits; resolves true when the page may be left. */
    confirmLeave: () => guard.confirmLeave()
  })
</script>

<template>
  <div
    data-block="settings/settings-form"
    class="flex flex-1 flex-col"
  >
    <div class="flex min-h-0 flex-1 flex-col">
      <form
        class="flex min-h-0 flex-1 flex-col"
        :aria-label="copy.accountTitle"
        novalidate
        @submit.prevent="save"
      >
        <div class="flex-1">
          <div
            class="layout-column-form layout-boundary-inline flex min-w-0 flex-col pb-(--layout-section-gap) pt-(--layout-section-gap)"
          >
            <PageHeader
              :title="copy.accountTitle"
              :description="copy.accountDescription"
              size="small"
            />
            <Transition
              mode="out-in"
              enter-active-class="animate-content-enter motion-reduce:animate-none"
            >
              <div
                v-if="loading"
                class="mt-(--layout-section-gap) flex min-w-0 flex-col gap-(--layout-section-gap)"
                role="status"
                aria-busy="true"
                :aria-label="copy.accountLoading"
              >
                <Card
                  v-for="section in 3"
                  :key="section"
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
                class="mt-(--layout-section-gap)"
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
                class="mx-0 mt-(--layout-section-gap) flex min-w-0 flex-col border-0 p-0"
                :disabled="saving"
              >
                <legend class="sr-only">{{ copy.accountTitle }}</legend>
                <ProfileGeneralGroup
                  :form="form"
                  :errors="errors"
                  :saving="saving"
                  :labels="labels"
                />
                <ProfileCompanyGroup
                  :form="form"
                  :errors="errors"
                  :saving="saving"
                  :labels="labels"
                />
                <ProfileAddressGroup
                  :form="form"
                  :saving="saving"
                  :labels="labels"
                />
                <SettingsGroup
                  :label="copy.loginSettings"
                  :hint="copy.loginSettingsHint"
                  anchor="login-settings"
                >
                  <Card :padded="false">
                    <template #default>
                      <Item.List>
                        <SettingsRow
                          :title="copy.allowSocialLogin"
                          :description="copy.allowSocialLoginDescription"
                          variant="compact"
                        >
                          <Switch
                            v-model="form.allowSocialLogin"
                            :aria-label="copy.allowSocialLogin"
                            :disabled="saving"
                          />
                        </SettingsRow>
                        <SettingsRow
                          :title="copy.multiFactor"
                          :description="copy.multiFactorDescription"
                          variant="compact"
                        >
                          <Button
                            :label="copy.manageMfa"
                            variant="outline"
                            size="medium"
                            href="/settings/mfa"
                          />
                        </SettingsRow>
                      </Item.List>
                    </template>
                  </Card>
                </SettingsGroup>
                <ProfileSourceControlGroup :labels="labels" />
                <ProfileAppearanceGroup :labels="labels" />
                <SettingsGroup
                  :label="copy.dangerZone"
                  :hint="copy.dangerZoneHint"
                  anchor="danger-zone"
                >
                  <Card :padded="false">
                    <template #default>
                      <Item.List>
                        <SettingsRow
                          :title="copy.deletePersonalAccount"
                          :description="copy.deletePersonalAccountDescription"
                          variant="compact"
                        >
                          <Button
                            type="button"
                            :label="copy.deleteAccount"
                            variant="danger"
                            size="medium"
                            icon="az az-trash"
                            @click="openDelete"
                          />
                        </SettingsRow>
                      </Item.List>
                    </template>
                  </Card>
                </SettingsGroup>
              </fieldset>
            </Transition>
          </div>
        </div>
        <Transition
          enter-active-class="transition-[translate,opacity] duration-moderate-02 ease-productive-entrance motion-reduce:transition-none"
          enter-from-class="translate-y-2 opacity-0"
          leave-active-class="transition-[translate,opacity] duration-fast-02 ease-productive-exit motion-reduce:transition-none"
          leave-to-class="translate-y-2 opacity-0"
        >
          <SaveBar
            v-if="dirty || saving"
            shortcut="meta+s"
            @save="save"
          >
            {{ copy.unsavedChanges }}

            <template #actions>
              <Button
                type="button"
                :label="copy.discard"
                variant="outline"
                size="medium"
                :disabled="saving"
                @click="discard"
              />
              <Button
                variant="primary"
                size="medium"
                type="submit"
                :loading="saving"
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
      </form>
    </div>

    <ConfirmDialog
      v-model:open="deleteOpen"
      variant="danger"
      :title="copy.deleteAccount"
      size="medium"
      :confirm-label="copy.deleteAccount"
      :confirmation-phrase="savedName"
      :loading="deleting"
      @confirm="confirmDelete"
    >
      <div class="flex flex-col gap-(--spacing-md)">
        <Alert
          severity="warning"
          :label="copy.deleteWarning"
        />
        <p class="m-0 text-body-sm text-(--text-muted)">{{ copy.deleteConsequence }}</p>
      </div>
    </ConfirmDialog>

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
  </div>
</template>
