import { send } from './client'

export interface AccountSettings {
  companyName: string
  billingEmail: string
  /** IANA name, one of `TIME_ZONES`. */
  timeZone: string
  weeklyReport: boolean
  /** Days the activity log is kept, a whole number from 1 to 365. */
  logRetentionDays: number
}

export const TIME_ZONES = [
  'America/New_York',
  'America/Chicago',
  'America/Denver',
  'America/Los_Angeles',
  'Europe/Lisbon',
  'UTC'
]

let settings: AccountSettings = {
  companyName: 'Acme',
  billingEmail: 'billing@example.com',
  timeZone: 'America/New_York',
  weeklyReport: true,
  logRetentionDays: 30
}

export function getAccountSettings(): Promise<AccountSettings> {
  return send('getAccountSettings', () => settings)
}

/** Replaces every setting: it takes the whole record. */
export type UpdateAccountSettings = (input: AccountSettings) => Promise<AccountSettings>

export const updateAccountSettings: UpdateAccountSettings = (input) =>
  send(
    'updateAccountSettings',
    () => {
      settings = input
      return settings
    },
    input
  )
