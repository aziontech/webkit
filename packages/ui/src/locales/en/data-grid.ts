export const dataGrid = {
  selectAll: 'Select all rows',
  selectRow: 'Select row {row}',
  resize: 'Resize {column}',
  invalidNumber: 'Enter a number',
  emptyTitle: 'No rows yet',
  emptyDescription: 'Add a row to start editing.',
  pasted: { one: 'Pasted {count} cell', other: 'Pasted {count} cells' },
  pastedSkipped: {
    one: 'Pasted {count} cell, {skippedCells}',
    other: 'Pasted {count} cells, {skippedCells}'
  },
  skipped: { one: '{count} skipped', other: '{count} skipped' },
  pasteReadonly: 'Read-only, nothing pasted',
  true: 'Yes',
  false: 'No'
} as const
