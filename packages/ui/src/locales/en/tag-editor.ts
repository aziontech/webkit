export const tagEditor = {
  label: 'Tags',
  key: 'Key',
  value: 'Value',
  keyPlaceholder: 'Enter key',
  valuePlaceholder: 'Enter value',
  add: 'Add new tag',
  remove: 'Remove tag',
  undo: 'Undo',
  undoLabel: 'Undo removal of tag {index}',
  markedForRemoval: 'This tag will be removed when you save.',
  markedNote: 'Removed on save',
  emptyTitle: 'No tags associated with the resource.',
  remaining: {
    one: 'You can add {count} more tag.',
    other: 'You can add {count} more tags.'
  },
  limitReached: {
    one: 'You have reached the limit of {count} tag.',
    other: 'You have reached the limit of {count} tags.'
  },
  keyRequired: 'Enter a key.',
  keyDuplicate: 'This key is already used by another tag.',
  keyReserved: 'Keys cannot start with "{prefix}".',
  keyInvalid: 'Use letters, numbers, spaces and + - = . _ : / @ only.',
  tooLong: {
    one: 'Use {count} character or fewer.',
    other: 'Use {count} characters or fewer.'
  }
} as const
