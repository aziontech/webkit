export const DELETE_DIALOG_COPY = {
  title: 'Delete resource',
  confirmLabel: 'Delete resource',
  cancelLabel: 'Cancel',
  triggerLabel: 'Delete resource',
  deletedToast: (name: string) => `${name} was deleted.`,

  warning: "Once confirmed, this action can't be reversed.",
  consequence:
    'The selected resource will be deleted, along with all associated settings or instances. Check the',
  helpCenter: 'Help Center',
  moreDetails: 'for more details.'
}

export type DeleteDialogCopy = typeof DELETE_DIALOG_COPY
