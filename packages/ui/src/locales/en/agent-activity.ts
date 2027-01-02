export const agentActivity = {
  label: 'Agent activity',
  steps: {
    one: '{count} step',
    other: '{count} steps'
  },
  finished: {
    one: 'Finished {count} step',
    other: 'Finished {count} steps'
  },
  stopped: {
    one: 'Stopped after {count} step',
    other: 'Stopped after {count} steps'
  },
  failed: 'Failed: {title}',
  pending: 'Pending',
  running: 'Running',
  success: 'Done',
  error: 'Failed',
  canceled: 'Canceled',
  skipped: 'Skipped'
} as const
