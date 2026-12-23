export const USAGE_COPY = {
  title: 'Usage',
  description: 'What your plan includes each month and how much this billing cycle used.',
  planTag: (plan: string) => `${plan} Plan`,
  changePlan: 'Change plan',
  loading: 'Loading the usage',
  retry: 'Try again',
  noPlanTitle: 'No plan yet',
  noPlanDescription:
    'Choose a plan to see what it includes each month and how much the account used.',
  choosePlan: 'Choose a plan',
  emptyTitle: 'No usage yet',
  emptyDescription: 'Limits and usage appear here when the first billing cycle starts.',
  bandsAriaLabel: 'Plan limits',
  ungrouped: 'Plan limits',
  bandHint: (plan: string) =>
    `What ${plan || 'your plan'} includes each month and how much this cycle used. Usage past a limit is billed at the rate under it.`,
  nearLimit: (count: number) => `${count} Near Limit`,
  usedOf: ' of ',
  usedAriaLabel: (label: string) => `${label} used`
}

export type UsageCopy = typeof USAGE_COPY
