import type { InvocationsStatus } from './detail-invocations.vue'

export const INVOCATIONS_COPY = {
  title: 'Invocation',
  description:
    'One run of this function, end to end: the path the request took and what each step cost.',

  loadError: (error: string) => `Couldn't load the invocations. ${error}`,
  retry: 'Retry',
  emptyTitle: 'No invocations yet',
  emptyDescription: 'Invocations appear here once a request runs this function.',

  statusCompleted: 'Completed',
  statusFailed: 'Failed',
  statusRunning: 'Running',
  openFunction: (name: string) => `Open ${name} in Functions`,
  copyInvocationId: 'Copy invocation ID',
  replay: 'Replay',
  recent: 'Recent',
  recentTooltip: 'Pick another invocation of this function',
  recentGroup: 'Recent invocations',
  actions: 'Invocation actions',
  openEvents: 'Open in Real-Time Events',
  functionSettings: 'Function settings',
  copyTrigger: 'Copy the request that triggered this invocation',

  factStarted: 'Started',
  factCompleted: 'Completed',
  factNotYet: 'Not yet',
  factDuration: 'Duration',
  factLocation: 'Location',

  pathTitle: 'Request path',
  pathDescription: 'The resources this invocation travelled, and the time it spent in each one.',
  showInTrace: (name: string) => `Show ${name} in the trace`,
  notReached: 'Not reached',
  nodeService: 'Service',
  nodeResource: 'Resource',
  nodeFunction: 'Function',
  nodeOrigin: 'Origin',
  stateLive: 'Live',
  stateActive: 'Active',
  stateFailed: 'Failed',
  stateRunning: 'Running',
  stateTimedOut: 'Timed out',
  stateWaiting: 'Waiting',
  stateAnswered: 'Answered',
  fieldAddress: 'Address',
  fieldLocation: 'Location',
  fieldMatchedRule: 'Matched rule',
  fieldPhase: 'Phase',
  fieldRuntime: 'Runtime',
  fieldTimeInFunction: 'Time in function',
  fieldHost: 'Host',
  fieldTimeAtOrigin: 'Time at origin',

  traceTitle: 'Trace',
  traceDescription:
    "One row per span, placed against the run's own clock. Select a row to read what it measured.",
  traceOf: (id: string) => `Trace of ${id}`,

  logsTitle: 'Logs',
  logsDescription: 'What the function printed while it ran, on the same clock as the trace.',
  streaming: 'Streaming',
  logsLoading: 'Waiting for the function to finish…',
  logsEmpty: 'No log lines yet.'
}

export type InvocationsCopy = typeof INVOCATIONS_COPY

const STATUS_KEYS = {
  Completed: 'statusCompleted',
  Failed: 'statusFailed',
  Running: 'statusRunning'
} as const satisfies Record<InvocationsStatus, keyof InvocationsCopy>

export const invocationStatusLabel = (copy: InvocationsCopy, status: InvocationsStatus) =>
  copy[STATUS_KEYS[status]]
