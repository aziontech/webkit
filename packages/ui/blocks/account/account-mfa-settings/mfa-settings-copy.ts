export const MFA_SETTINGS_COPY = {
  title: 'Multi-factor authentication',
  description: 'Who signs in with a second factor, and whether the account requires one.',
  documentation: 'Documentation',
  documentationAriaLabel: 'Documentation (opens in a new tab)',

  requireTitle: 'Require MFA',
  requireRowDescription:
    'Everyone in the account must use a second factor to sign in. People without one set it up at their next sign-in.',
  requireSwitchAriaLabel: 'Require MFA',
  passwordOnlyWarning: (without: number, total: number) =>
    `${without} of ${total} people sign in with a password only. Require MFA, or remind them to set it up.`,

  requireDialogTitle: 'Require MFA',
  requireConfirm: 'Require MFA',
  requireEveryoneUses:
    'Everyone in the account already uses MFA. New people set it up at their first sign-in.',
  requireWithout: (count: number, names: string) =>
    `${count} ${count === 1 ? 'person does' : 'people do'} not use MFA yet (${names}). ` +
    'They are asked to set it up at their next sign-in and cannot use the account until they do.',
  relaxDialogTitle: 'Stop requiring MFA',
  relaxConfirm: 'Stop requiring MFA',
  relaxAfter: 'New people and anyone whose MFA is reset can then sign in with a password only.',
  relaxEveryoneKeeps: 'Everyone keeps the MFA they set up.',
  relaxWithout: (count: number) =>
    `${count} ${count === 1 ? 'person' : 'people'} without MFA can sign in again.`,
  resetDialogTitle: 'Reset MFA',
  resetDescription: (name: string) =>
    `${name} loses the second factor they set up and signs in with their password only until they set one up again. Use it when they lost their device.`,
  resetConfirm: 'Reset MFA',

  name: 'Name',
  email: 'Email',
  mfa: 'MFA',
  method: 'Method',
  setUp: 'Set up',
  enabled: 'Enabled',
  notSetUp: 'Not set up',
  filterAriaLabel: 'Filter people',
  retry: 'Try again',
  permissionTitle: "You can't view MFA status",
  permissionDescription: "Ask an account owner for access to the members' MFA settings.",
  notFoundTitle: 'Account not found',
  notFoundDescription: 'This account no longer exists or you followed an old link.',
  tableAriaLabel: 'People and their MFA status',
  actions: 'Actions',
  resetMfa: 'Reset MFA',
  sendReminder: 'Send setup reminder',
  emptyTitle: 'No people yet',
  emptyDescription: 'People appear here with their MFA status once they join the account.',
  noMatchTitle: 'No matching people',
  noMatchDescription: 'No person matches these filters.',
  clearFilters: 'Clear filters'
}

export type MfaSettingsCopy = typeof MFA_SETTINGS_COPY
