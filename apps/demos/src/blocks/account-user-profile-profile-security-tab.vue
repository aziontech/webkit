<script setup lang="ts">
  import Alert from '@aziontech/ui/alert'
  import Button from '@aziontech/ui/button'
  import Card from '@aziontech/ui/card'
  import ConfirmDialog from '@aziontech/ui/confirm-dialog'
  import FieldError from '@aziontech/ui/field-error'
  import Item from '@aziontech/ui/item'
  import PasswordInput from '@aziontech/ui/password-input'
  import { DEFAULT_PASSWORD_REQUIREMENTS } from '@aziontech/ui/password-requirements'
  import PasswordRequirements from '@aziontech/ui/password-requirements-root'
  import SettingsGroup from '@aziontech/ui/settings-group'
  import SettingsRow from '@aziontech/ui/settings-row'
  import Switch from '@aziontech/ui/switch'
  import Tag from '@aziontech/ui/tag'
  import Timestamp from '@aziontech/ui/timestamp'
  import { computed, ref, useId, watch } from 'vue'

  import { USER_PROFILE_COPY, type UserProfileCopy } from './account-user-profile.user-profile-copy'
  import type {
    UserProfilePasswordChange,
    UserProfileSecurityForm,
    UserProfileSecurityPolicy
  } from './account-user-profile.user-profile-model'

  export interface ProfileSecurityTabProps {
    /** The security state and the organization's policy. */
    policy: UserProfileSecurityPolicy
    /** The request that turns multi-factor off is in flight: Turn off spins and the dialog stays open. */
    disablingMfa?: boolean
    /** Why turning multi-factor off was refused, shown in the dialog. */
    disableMfaError?: string
    /** Copy that replaces the English defaults, key by key. */
    labels?: Partial<UserProfileCopy>
  }

  const props = withDefaults(defineProps<ProfileSecurityTabProps>(), {
    disablingMfa: false,
    disableMfaError: '',
    labels: () => ({})
  })

  const copy = computed<UserProfileCopy>(() => ({ ...USER_PROFILE_COPY, ...props.labels }))

  const tokensSummary = computed(() => {
    const { activeTokensCount, lastTokenClient } = props.policy
    const sentence = copy.value.tokensSummary(activeTokensCount, lastTokenClient)
    const [before = '', after = ''] = (
      sentence.includes('{time}') ? sentence : `${sentence} {time}`
    ).split('{time}')
    return { before, after }
  })

  const form = defineModel<UserProfileSecurityForm>('form', { required: true })

  const emit = defineEmits<{
    'manage-tokens': [event: MouseEvent]
    'change-password': [event: MouseEvent, change: UserProfilePasswordChange]
    'mfa-change': [enabled: boolean]
  }>()

  const currentErrorId = useId()
  const newErrorId = useId()
  const confirmErrorId = useId()

  const submitted = ref(false)
  const confirmingMfaOff = ref(false)
  const mfaOffFailure = ref('')

  const currentError = computed(() =>
    submitted.value && !form.value.currentPassword ? copy.value.currentPasswordRequired : ''
  )
  const newError = computed(() =>
    submitted.value &&
    !DEFAULT_PASSWORD_REQUIREMENTS.every((rule) => rule.test.test(form.value.newPassword))
      ? copy.value.newPasswordInvalid
      : ''
  )
  const confirmError = computed(() =>
    submitted.value && form.value.confirmPassword !== form.value.newPassword
      ? copy.value.passwordsDiffer
      : ''
  )

  const mfaOn = ref(props.policy.mfaEnabled)
  watch([() => props.policy, () => props.policy.mfaEnabled] as const, ([, enabled]) => {
    mfaOn.value = enabled
    if (!enabled) confirmingMfaOff.value = false
  })

  const mfaEnabled = computed({
    get: () => mfaOn.value,
    set: (enabled: boolean) => {
      if (enabled) turnMfaOn()
      else confirmingMfaOff.value = true
    }
  })

  function turnMfaOn() {
    mfaOn.value = true
    emit('mfa-change', true)
  }

  function turnMfaOff() {
    if (!props.disablingMfa) emit('mfa-change', false)
  }

  watch(confirmingMfaOff, (isOpen) => {
    if (isOpen) mfaOffFailure.value = ''
  })
  watch([() => props.disablingMfa, () => props.disableMfaError], ([busy, message], [wasBusy]) => {
    mfaOffFailure.value = busy || !confirmingMfaOff.value ? '' : message
    if (wasBusy && !busy && !message) confirmingMfaOff.value = false
  })

  function changePassword(event: MouseEvent) {
    submitted.value = true
    if (currentError.value || newError.value || confirmError.value) return
    emit('change-password', event, {
      currentPassword: form.value.currentPassword,
      newPassword: form.value.newPassword
    })
    form.value = { currentPassword: '', newPassword: '', confirmPassword: '' }
    submitted.value = false
  }
</script>

<template>
  <div class="flex flex-col">
    <SettingsGroup
      :label="copy.password"
      :hint="policy.ssoManaged ? copy.passwordHintSso : copy.passwordHint"
      anchor="password"
    >
      <div class="flex flex-col gap-(--layout-group-gap)">
        <Alert
          v-if="policy.ssoManaged"
          severity="info"
          :title="copy.managedBy(policy.ssoProvider)"
          :label="copy.managedByDescription"
        />
        <Card
          v-if="!policy.ssoManaged"
          :padded="false"
        >
          <Item.List>
            <SettingsRow :title="copy.currentPassword">
              <div class="flex w-full flex-col gap-(--spacing-2xs)">
                <PasswordInput
                  v-model="form.currentPassword"
                  autocomplete="current-password"
                  :disabled="policy.ssoManaged"
                  :invalid="Boolean(currentError)"
                  :aria-describedby="currentError ? currentErrorId : undefined"
                  :aria-label="copy.currentPassword"
                />
                <FieldError
                  v-if="currentError"
                  :id="currentErrorId"
                  >{{ currentError }}</FieldError
                >
              </div>
            </SettingsRow>
            <SettingsRow
              :title="copy.newPassword"
              :description="copy.newPasswordDescription"
            >
              <div class="flex w-full flex-col gap-(--spacing-xs)">
                <PasswordInput
                  v-model="form.newPassword"
                  autocomplete="new-password"
                  :disabled="policy.ssoManaged"
                  :invalid="Boolean(newError)"
                  :aria-describedby="newError ? newErrorId : undefined"
                  :aria-label="copy.newPassword"
                />
                <PasswordRequirements
                  v-if="!policy.ssoManaged"
                  :value="form.newPassword"
                />
                <FieldError
                  v-if="newError"
                  :id="newErrorId"
                  >{{ newError }}</FieldError
                >
              </div>
            </SettingsRow>
            <SettingsRow :title="copy.confirmPassword">
              <div class="flex w-full flex-col gap-(--spacing-2xs)">
                <PasswordInput
                  v-model="form.confirmPassword"
                  autocomplete="new-password"
                  :disabled="policy.ssoManaged"
                  :invalid="Boolean(confirmError)"
                  :aria-describedby="confirmError ? confirmErrorId : undefined"
                  :aria-label="copy.confirmPassword"
                />
                <FieldError
                  v-if="confirmError"
                  :id="confirmErrorId"
                  >{{ confirmError }}</FieldError
                >
              </div>
            </SettingsRow>
          </Item.List>
        </Card>
        <div
          v-if="!policy.ssoManaged"
          class="flex justify-end"
        >
          <Button
            type="button"
            :label="copy.changePassword"
            variant="secondary"
            size="medium"
            @click="changePassword"
          />
        </div>
      </div>
    </SettingsGroup>

    <SettingsGroup
      :label="copy.access"
      :hint="copy.accessHint"
      anchor="access"
    >
      <Card :padded="false">
        <Item.List>
          <SettingsRow
            :title="copy.mfa"
            :description="policy.mfaEnforced ? copy.mfaEnforcedDescription : copy.mfaDescription"
            variant="compact"
          >
            <template #title>
              <span class="flex flex-wrap items-center gap-(--spacing-xs)">
                <span>{{ copy.mfa }}</span>
                <Tag
                  v-if="policy.mfaEnforced"
                  :label="copy.mfaRequired"
                  severity="warning"
                />
              </span>
            </template>
            <Switch
              v-model="mfaEnabled"
              :disabled="policy.mfaEnforced"
              :aria-label="copy.mfa"
            />
          </SettingsRow>
          <SettingsRow
            :title="copy.personalTokens"
            variant="compact"
            stackable
          >
            <template #description>
              {{ tokensSummary.before }}<Timestamp :value="policy.lastTokenUsedAt" />{{
                tokensSummary.after
              }}
            </template>
            <Button
              type="button"
              :label="copy.manageTokens"
              variant="outline"
              size="small"
              @click="emit('manage-tokens', $event)"
            />
          </SettingsRow>
        </Item.List>
      </Card>
    </SettingsGroup>

    <ConfirmDialog
      v-model:open="confirmingMfaOff"
      :title="copy.mfaOffTitle"
      :description="copy.mfaOffDescription"
      :confirm-label="copy.mfaOffConfirm"
      :loading="disablingMfa"
      @confirm="turnMfaOff"
    >
      <template
        v-if="mfaOffFailure"
        #default
      >
        <Alert
          severity="danger"
          :label="mfaOffFailure"
        />
      </template>
    </ConfirmDialog>
  </div>
</template>
