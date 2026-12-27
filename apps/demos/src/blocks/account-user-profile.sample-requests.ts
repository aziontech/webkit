import { reactive } from 'vue'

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
    preferences: samplePreferences
  })

  const save = (payload: UserProfileSavePayload) => {
    page.profile = payload.profile
    page.notifications = payload.notifications
    page.preferences = payload.preferences
  }

  const setMfa = (mfaEnabled: boolean) => {
    page.securityPolicy = { ...page.securityPolicy, mfaEnabled }
  }

  return { page, on: { save, 'mfa-change': setMfa } }
}
