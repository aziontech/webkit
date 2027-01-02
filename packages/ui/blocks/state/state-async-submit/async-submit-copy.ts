export const ASYNC_SUBMIT_COPY = {
  unnamedService: 'your service',
  title: (name: string) => `Deploy ${name}`,
  description: (path: string) => `Builds ${path} and publishes it to production.`,
  statusDeploying: 'Deploying',
  statusFailed: 'Failed',
  statusDeployed: 'Deployed',
  statusIdle: 'Idle',

  edit: 'Edit',
  redeploy: 'Redeploy',
  openService: 'Open service',
  live: (name: string, domain: string, attempts: number) =>
    `${name} is live at ${domain}. It took ${attempts} attempt${attempts > 1 ? 's' : ''}.`,

  emptyTitle: 'No deployment running',
  emptyDescription: (name: string) =>
    `Deploy ${name} to build it and publish it to production. It takes about half a minute, and you can leave this page while it runs.`,
  deploy: 'Deploy',

  toastRunning: (name: string) => `Deploying ${name}…`,
  toastRunningDescription: (path: string) => `${path}. It keeps running if you leave.`,
  toastFailed: (name: string) => `${name} wasn't deployed.`,
  toastFailedDescription: (step: string) => `${step} failed.`,
  theDeploy: 'The deploy',
  toastLive: (name: string) => `${name} is live.`,
  toastLiveDescription: (domain: string) => `It is available at ${domain}.`,

  deployment: 'Deployment',
  building: 'Building',
  logView: 'Log view',
  phased: 'Phased',
  complete: 'Complete',
  logs: 'Logs',
  stepsDone: (done: number, total: number) => `${done}/${total} steps`,
  failedStep: (step: string) => `Failed: ${step}`,
  neverRan: (step: string) => `Never ran. The deployment stopped at ${step}.`,
  noLogLines: 'No log lines yet.'
}

export type AsyncSubmitCopy = typeof ASYNC_SUBMIT_COPY
