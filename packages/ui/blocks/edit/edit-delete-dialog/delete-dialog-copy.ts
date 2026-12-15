export const DELETE_DIALOG_COPY = {
  noun: 'resource',
  action: (noun: string) => `Delete ${noun}`,
  cancelLabel: 'Cancel',
  deletedToast: (name: string) => `${name} deleted.`,

  warning: "Once confirmed, this action can't be reversed.",
  consequence: (noun: string) =>
    `The selected ${noun} will be deleted, along with all associated settings or instances.`,
  docs: 'Check the {link} for more details.',
  helpCenter: 'Help Center'
}

export type DeleteDialogCopy = typeof DELETE_DIALOG_COPY
