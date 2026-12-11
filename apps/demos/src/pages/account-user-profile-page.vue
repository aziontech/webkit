<script setup lang="ts">
  import { toast } from '@aziontech/ui/toast'
  import { ref, watch } from 'vue'
  import { useRoute } from 'vue-router'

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
  import { account } from '../lib/navigation'
  import { settings } from '../lib/settings'

  const [firstName = '', ...rest] = account.name.split(' ')
  const handle = account.email.split('@')[0] ?? ''
  const profile = ref<UserProfileData>({
    ...sampleProfile,
    firstName,
    lastName: rest.join(' '),
    handle,
    avatar: account.src,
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
  const route = useRoute()
  const tabFromQuery = (): UserProfileTab => {
    const tab = route.query.tab
    return USER_PROFILE_TABS.find((value) => value === tab) ?? 'overview'
  }
  const activeTab = ref<UserProfileTab>(tabFromQuery())
  watch(
    () => route.query.tab,
    () => {
      activeTab.value = tabFromQuery()
    }
  )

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
    @save="onSave"
    @change-password="onChangePassword"
    @mfa-change="onMfaChange"
  />
</template>
