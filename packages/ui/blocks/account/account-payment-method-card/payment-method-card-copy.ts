export const PAYMENT_METHOD_CARD_COPY = {
  title: 'Payment method',
  endingIn: (last4: string) => `Ending in ${last4}`,
  change: 'Change',
  changeDisabledReason: 'You can change the card once the current request finishes.',

  formLabel: 'Change payment method',
  legend: 'Payment method',
  holder: 'Cardholder name',
  holderPlaceholder: 'Jane A. Doe',
  country: 'Country or region',
  countryPlaceholder: 'Select an option',
  countryBrazil: 'Brazil',
  countryCanada: 'Canada',
  countryGermany: 'Germany',
  countryJapan: 'Japan',
  countryUnitedKingdom: 'United Kingdom',
  countryUnitedStates: 'United States',
  number: 'Card number',
  expiry: 'Expiration date',
  expiryPlaceholder: 'MM / YY',
  expiryHint: 'Month and year, as MM/YY.',
  code: 'Security code',
  codeHint: '3 or 4 digits on the back.',
  pciNotice: 'Sensitive data is handled by a PCI-compliant payment partner.',
  cancel: 'Cancel',
  update: 'Update',

  required: 'This field is required.',
  numberInvalid: 'Enter the 12 to 19 digits on the front of the card.',
  expiryInvalid: 'Enter the month and year as MM/YY.',
  codeInvalid: 'Enter the 3 or 4 digits on the back of the card.'
}

export type PaymentMethodCardCopy = typeof PAYMENT_METHOD_CARD_COPY
