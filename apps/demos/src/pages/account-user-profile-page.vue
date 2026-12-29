<script setup lang="ts">
  import { toast } from '@aziontech/ui/toast'
  import { computed } from 'vue'
  import { useRouter } from 'vue-router'

  import { sampleYears } from '../blocks/account-user-profile.sample'
  import {
    USER_PROFILE_TABS,
    type UserProfileSavePayload,
    type UserProfileTab
  } from '../blocks/account-user-profile.user-profile-model'
  import AccountUserProfile from '../blocks/account-user-profile.vue'
  import { useDemoState } from '../lib/demo-state'
  import { useMockRequest, useMockSave } from '../lib/mock-request'
  import { mfaEnabled, notifications, preferences, profile, securityPolicy } from '../lib/profile'
  import { settings } from '../lib/settings'
  import { account } from '../lib/store'
  import { useTabRoute } from '../lib/tab-routes'

  const router = useRouter()
  const { state, clear } = useDemoState()
  const { loading: requesting, run } = useMockRequest(600)
  const loading = computed(() => state.value === 'loading' || requesting.value)
  const error = computed(() =>
    state.value === 'error' && !requesting.value ? 'The server did not answer.' : ''
  )
  const years = computed(() =>
    ['loading', 'empty', 'error'].includes(state.value) ? [] : sampleYears
  )

  const activeTab = useTabRoute<UserProfileTab>('profile', USER_PROFILE_TABS)

  const onSave = (payload: UserProfileSavePayload) => {
    profile.value = { ...payload.profile }
    notifications.value = { ...payload.notifications }
    preferences.value = { ...payload.preferences }
    account.name = `${payload.profile.firstName} ${payload.profile.lastName}`.trim()
    account.email = payload.profile.email.trim()
    toast.success('Profile saved.', { closable: true })
  }

  const setAvatar = (avatar: string) => {
    profile.value = { ...profile.value, avatar }
  }

  const readAvatar = (file: File | undefined) => {
    if (!file) return
    if (!file.type.startsWith('image/')) {
      toast.error('Choose an image file.', { closable: true })
      return
    }
    const reader = new FileReader()
    reader.addEventListener('load', () => {
      setAvatar(String(reader.result))
      toast.success('Profile picture updated.', { closable: true })
    })
    reader.readAsDataURL(file)
  }

  const onUploadAvatar = () => {
    const input = document.createElement('input')
    input.type = 'file'
    input.accept = 'image/*'
    input.addEventListener('change', () => readAvatar(input.files?.[0]))
    input.click()
  }

  const onRemoveAvatar = () => {
    const before = profile.value.avatar ?? ''
    setAvatar('')
    toast.success('Profile picture removed.', {
      actions: [{ label: 'Undo', onClick: () => setAvatar(before) }],
      closable: true
    })
  }

  const onChangePassword = () => {
    toast.success('Password changed.', { closable: true })
  }

  const { loading: disablingMfa, run: runDisableMfa } = useMockSave()

  const onMfaChange = (enabled: boolean) => {
    if (enabled) {
      mfaEnabled.value = true
      toast.success('Multi-factor authentication is on.', { closable: true })
      return
    }
    runDisableMfa(() => {
      mfaEnabled.value = false
      toast.success('Multi-factor authentication is off.', { closable: true })
    })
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
    :disabling-mfa="disablingMfa"
    @retry="run(clear)"
    @save="onSave"
    @upload-avatar="onUploadAvatar"
    @remove-avatar="onRemoveAvatar"
    @manage-tokens="router.push('/console/settings/tokens')"
    @view-watched="router.push('/console/resources')"
    @change-password="onChangePassword"
    @mfa-change="onMfaChange"
  />
</template>
