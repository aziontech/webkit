export const DEPLOY_PROGRESS_DIALOG_COPY = {
  settingsNoun: (count: number) => (count === 1 ? 'Deployment Setting' : 'Deployment Settings'),
  pageTitle: 'Deployment',
  pageDescription: (count: number, noun: string) =>
    `Deploys to ${count} ${noun}, each going live on its own.`,
  showProgress: 'Show progress',

  statusQueued: 'Queued',
  statusDeploying: 'Deploying',
  statusDone: 'Done',
  statusFailed: 'Failed',

  filterAll: 'All',
  filterRemaining: (count: number) => `Remaining ${count}`,
  filterFailed: (count: number) => `Failed ${count}`,
  filterDone: (count: number) => `Done ${count}`,
  filterLabel: 'Filter deploys by status',

  titleEmpty: 'Nothing to deploy',
  tallyEmpty: 'This run has no Deployment Setting yet.',
  emptyRun: 'Each Deployment Setting of the run shows here.',
  titleRunning: (settled: number, total: number) => `Deploying… ${settled} of ${total} done`,
  titlePartial: (done: number, total: number, noun: string) =>
    `Deployed ${done} of ${total} ${noun}`,
  titleDeployed: (total: number, noun: string) => `Deployed ${total} ${noun}`,
  tallyPartial: (done: number, failed: number) =>
    `${done} succeeded, ${failed} failed. Each Deployment Setting deploys on its own, and the ones that succeeded stay live.`,
  tallyDeployed: (done: number) => `All ${done} succeeded and are live.`,
  outcomeSomeFailed: 'Some failed',
  outcomeSucceeded: 'Succeeded',
  progressLabel: 'Deploy progress',
  deployingName: (name: string) => `Deploying ${name}`,
  listLabel: 'Deployment Settings',
  emptyFailed: 'Nothing failed.',
  emptyState: 'Nothing in this state.',
  retryFailed: 'Try failed again',
  hide: 'Hide',
  close: 'Close',

  toastRunningTitle: (resource: string) => (resource ? `Deploying ${resource}…` : 'Deploying…'),
  toastRunningDescription: (resource: string) =>
    `${resource ? `${resource} to` : 'To'} every project these settings reach. It keeps running if you leave.`,
  toastFailedDescription: (failed: number) =>
    `${failed} failed and kept its version. The ones that succeeded stay live.`,
  toastDeployedDescription: (resource: string) =>
    `${resource || 'The new version'} serves every project they reach.`,

  dropTitle: 'New production deployment',
  dropEnvironment: 'Production',
  dropDescription: (resource: string, count: number, noun: string) =>
    `These files ship as the new production version${resource ? ` of ${resource}` : ''}, replacing the one serving now. Production deploys with ${count} ${noun}.`,
  droppedFiles: 'Dropped files',
  dropManifest: (count: number, size: string) =>
    `${count} ${count === 1 ? 'file' : 'files'}, ${size}`,
  dropMoreFiles: (count: number) => `and ${count} more`,
  cancel: 'Cancel',
  deployToProduction: 'Deploy to production'
}

export type DeployProgressDialogCopy = typeof DEPLOY_PROGRESS_DIALOG_COPY
