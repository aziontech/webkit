export const CHANGE_PLAN_DRAWER_COPY = {
  changePlan: 'Change plan',
  compareDescription: 'Compare what each tier includes before moving the account onto it.',
  billingPeriod: 'Billing period',
  monthly: 'Monthly',
  yearly: 'Yearly',
  currentPlan: 'Current Plan',

  upgradeTitle: (plan: string) => `Upgrade to ${plan}`,
  upgrade: 'Upgrade',
  cancel: 'Cancel',
  shortcutGroup: 'Drawer',
  termsRequired: 'Accept the Terms of Service and the Privacy Policy to upgrade.',
  upgradeFailed: (current: string) => `The upgrade failed. The account is still on ${current}.`,
  retry: 'Try again',
  upgraded: (target: string) => `The account was upgraded to ${target}.`,

  summary: 'Summary',
  dueToday: 'Due today',
  renewalNote: (yearly: boolean) =>
    `Taxes are calculated from the address below and shown on the invoice. The plan renews ${yearly ? 'every year' : 'every month'} on the day you upgrade; cancel any time from Billing.`,
  total: 'Total',

  paymentMethod: 'Payment method',
  endingIn: (last4: string) => `Ending in ${last4}`,
  change: 'Change',
  declinedAlert: (current: string) =>
    `The card was declined, so the account is still on ${current}. Check the number or use another card, then select Upgrade again.`,
  selectPlaceholder: 'Select an option',
  pciNotice: 'Sensitive data is handled by a PCI-compliant payment partner.',
  update: 'Update',

  addressTitle: 'Address information',
  useAccountInformation: 'Use the same information as my account',
  useAccountInformationHint: 'Uncheck to bill this organization at a different address.',
  country: 'Country',
  postalCode: 'Postal code',
  state: 'State or region',
  city: 'City',
  line1: 'Address',
  line2: 'Address line 2',
  line2Hint: 'Optional. Apartment, suite or floor.',
  countryBrazil: 'Brazil',
  countryCanada: 'Canada',
  countryGermany: 'Germany',
  countryJapan: 'Japan',
  countryUnitedKingdom: 'United Kingdom',
  countryUnitedStates: 'United States',
  stateCalifornia: 'California',
  stateNewYork: 'New York',
  stateTexas: 'Texas',
  stateWashington: 'Washington',
  cityLosAngeles: 'Los Angeles',
  citySanDiego: 'San Diego',
  citySanFrancisco: 'San Francisco',

  termsAccept: 'I accept the',
  termsOfService: 'Terms of Service',
  termsAnd: 'and the',
  privacyPolicy: 'Privacy Policy',

  included: "What's included",
  learnPricing: 'Learn more about pricing',
  comparePlans: 'Compare plans'
}

export type ChangePlanDrawerCopy = typeof CHANGE_PLAN_DRAWER_COPY
