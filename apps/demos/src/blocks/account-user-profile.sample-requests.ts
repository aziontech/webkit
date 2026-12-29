import { onScopeDispose, reactive } from 'vue'

import {
  sampleNotifications,
  samplePreferences,
  sampleProfile,
  sampleSecurityPolicy,
  sampleYears
} from './account-user-profile.sample'
import type { UserProfileSavePayload } from './account-user-profile.user-profile-model'

export function useSampleProfile() {
  const page = reactive({
    profile: sampleProfile,
    years: sampleYears,
    securityPolicy: sampleSecurityPolicy,
    notifications: sampleNotifications,
    preferences: samplePreferences,
    disablingMfa: false
  })

  const save = (payload: UserProfileSavePayload) => {
    page.profile = payload.profile
    page.notifications = payload.notifications
    page.preferences = payload.preferences
  }

  let timer: ReturnType<typeof setTimeout> | undefined
  const setMfa = (mfaEnabled: boolean) => {
    page.disablingMfa = !mfaEnabled
    clearTimeout(timer)
    timer = setTimeout(
      () => {
        page.securityPolicy = { ...page.securityPolicy, mfaEnabled }
        page.disablingMfa = false
      },
      mfaEnabled ? 0 : 700
    )
  }
  onScopeDispose(() => clearTimeout(timer))

  return { page, on: { save, 'mfa-change': setMfa } }
}
