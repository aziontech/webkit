<script setup lang="ts">
  import { toast } from '@aziontech/ui/toast'
  import { computed, ref } from 'vue'

  import {
    sampleNotifications,
    samplePreferences,
    sampleProfile,
    sampleSecurityPolicy
  } from '../blocks/account-user-profile.sample'
  import {
    USER_PROFILE_TABS,
    type UserProfileData,
    type UserProfileNotificationSettings,
    type UserProfilePreferences,
    type UserProfileSavePayload,
    type UserProfileSecurityPolicy,
    type UserProfileTab
  } from '../blocks/account-user-profile.user-profile-model'
  import AccountUserProfile from '../blocks/account-user-profile.vue'
  import { useDemoState } from '../lib/demo-state'
  import { useMockRequest } from '../lib/mock-request'
  import { settings } from '../lib/settings'
  import { account } from '../lib/store'
  import { useTabRoute } from '../lib/tab-routes'

  const { state, clear } = useDemoState()
  const { loading: requesting, run } = useMockRequest(600)
  const loading = computed(() => state.value === 'loading' || requesting.value)
  const error = computed(() =>
    state.value === 'error' && !requesting.value ? 'The server did not answer.' : ''
  )
  const years = computed(() =>
    ['loading', 'empty', 'error'].includes(state.value) ? [] : undefined
  )

  const [firstName = '', ...rest] = account.name.split(' ')
  const handle = account.email.split('@')[0] ?? ''
  const profile = ref<UserProfileData>({
    ...sampleProfile,
    firstName,
    lastName: rest.join(' '),
    handle,
    email: account.email,
    alternateEmails: [account.email, 'ops@example.com']
  })
  const notifications = ref<UserProfileNotificationSettings>({ ...sampleNotifications })
  const preferences = ref<UserProfilePreferences>({
    ...samplePreferences,
    keyboardShortcuts: settings.shortcuts,
    reduceMotion: settings.reduceMotion
  })
  const securityPolicy = ref<UserProfileSecurityPolicy>({ ...sampleSecurityPolicy })
  const activeTab = useTabRoute<UserProfileTab>('profile', USER_PROFILE_TABS)

  const onSave = (payload: UserProfileSavePayload) => {
    profile.value = { ...payload.profile }
    notifications.value = { ...payload.notifications }
    preferences.value = { ...payload.preferences }
    settings.shortcuts = payload.preferences.keyboardShortcuts
    settings.reduceMotion = payload.preferences.reduceMotion
    account.name = `${payload.profile.firstName} ${payload.profile.lastName}`.trim()
    account.email = payload.profile.email.trim()
    toast.success('Profile saved.', { closable: true })
  }

  const onChangePassword = () => {
    toast.success('Password changed.', { closable: true })
  }

  const onMfaChange = (enabled: boolean) => {
    securityPolicy.value = { ...securityPolicy.value, mfaEnabled: enabled }
    toast.success(
      enabled ? 'Multi-factor authentication is on.' : 'Multi-factor authentication is off.',
      { closable: true }
    )
  }
</script>

<template>
  <AccountUserProfile
    v-model:active-tab="activeTab"
    v-model:theme="settings.theme"
    :profile="profile"
    :notifications="notifications"
    :preferences="preferences"
    :security-policy="securityPolicy"
    :years="years"
    :loading="loading"
    :error="error"
    @retry="run(clear)"
    @save="onSave"
    @change-password="onChangePassword"
    @mfa-change="onMfaChange"
  />
</template>
