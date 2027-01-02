export const PAYMENT_METHOD_CARD_COPY = {
  title: 'Payment method',
  endingIn: (last4: string) => `Ending in ${last4}`,
  change: 'Change',
  noCard: 'No card on file',
  addCard: 'Add card',
  changeDisabledReason: 'You can change the card once the current request finishes.',

  formLabel: 'Change payment method',
  addFormLabel: 'Add payment method',
  legend: 'Payment method',
  pciNotice: 'Sensitive data is handled by a PCI-compliant payment partner.',
  cancel: 'Cancel',
  update: 'Update'
}

export type PaymentMethodCardCopy = typeof PAYMENT_METHOD_CARD_COPY
