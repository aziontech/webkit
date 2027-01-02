export const uploadProgress = {
  label: 'File transfers',
  uploading: {
    one: 'Uploading {done} of {count} file',
    other: 'Uploading {done} of {count} files'
  },
  moving: {
    one: 'Moving {done} of {count} file',
    other: 'Moving {done} of {count} files'
  },
  deleting: {
    one: 'Deleting {done} of {count} file',
    other: 'Deleting {done} of {count} files'
  },
  uploaded: {
    one: '{count} file uploaded',
    other: '{count} files uploaded'
  },
  moved: {
    one: '{count} file moved',
    other: '{count} files moved'
  },
  deleted: {
    one: '{count} file deleted',
    other: '{count} files deleted'
  },
  failed: {
    one: '{count} failed',
    other: '{count} failed'
  },
  itemFailed: 'Failed',
  queued: 'Waiting',
  processing: 'Processing',
  done: 'Done',
  canceled: 'Canceled',
  cancelAll: 'Cancel all',
  cancelItem: 'Cancel {name}',
  retryItem: 'Try {name} again',
  retryFailed: 'Try failed again',
  close: 'Close',
  expand: 'Show files',
  collapse: 'Hide files',
  itemProgress: '{name} progress',
  outcomeWithFailures: '{outcome}, {failures}'
} as const
