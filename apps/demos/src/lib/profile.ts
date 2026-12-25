import { computed, ref } from 'vue'

import { sampleNow, sampleTokens } from '../blocks/account-personal-tokens.sample'
import type { PersonalTokensToken } from '../blocks/account-personal-tokens.vue'
import {
  sampleNotifications,
  samplePreferences,
  sampleProfile,
  sampleSecurityPolicy
} from '../blocks/account-user-profile.sample'
import type {
  UserProfileData,
  UserProfileNotificationSettings,
  UserProfilePreferences,
  UserProfileSecurityPolicy
} from '../blocks/account-user-profile.user-profile-model'
import { settings } from './settings'
import { account } from './store'

export const tokens = ref<PersonalTokensToken[]>(sampleTokens.map((token) => ({ ...token })))

export function updateToken(id: string, change: Partial<PersonalTokensToken>): void {
  tokens.value = tokens.value.map((token) => (token.id === id ? { ...token, ...change } : token))
}

const [firstName = '', ...lastNames] = account.name.split(' ')

export const profile = ref<UserProfileData>({
  ...sampleProfile,
  firstName,
  lastName: lastNames.join(' '),
  handle: account.email.split('@')[0] ?? '',
  email: account.email,
  alternateEmails: [account.email, 'ops@example.com'],
  websiteUrl: 'https://example.com/amy'
})

export const notifications = ref<UserProfileNotificationSettings>({
  ...sampleNotifications,
  defaultEmail: account.email
})

const savedPreferences = ref<UserProfilePreferences>({ ...samplePreferences })

export const preferences = computed<UserProfilePreferences>({
  get: () => ({
    ...savedPreferences.value,
    keyboardShortcuts: settings.shortcuts,
    reduceMotion: settings.reduceMotion
  }),
  set: (values) => {
    savedPreferences.value = { ...values }
    settings.shortcuts = values.keyboardShortcuts
    settings.reduceMotion = values.reduceMotion
  }
})

export const mfaEnabled = ref(sampleSecurityPolicy.mfaEnabled)

const isActive = (token: PersonalTokensToken) =>
  !token.revoked && token.expiresAt.getTime() > sampleNow.getTime()

export const securityPolicy = computed<UserProfileSecurityPolicy>(() => ({
  ...sampleSecurityPolicy,
  mfaEnabled: mfaEnabled.value,
  activeTokensCount: tokens.value.filter(isActive).length
}))
