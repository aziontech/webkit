export const ACTION_APPROVAL_COPY = {
  heading: 'AI assistant',
  conversation: 'Conversation with the AI assistant',
  connectionInterrupted: 'The connection was interrupted before the response finished.',
  runTool: (name: string) => `Run ${name}?`,
  actionAgain: (verb: string) => `${verb} again`,
  retry: 'Try again',
  structuredFailed: 'The structured answer failed',
  structuredMismatch: 'The answer did not match the expected format.',
  decisionNotSent: 'Your decision was not sent',

  modelAuto: 'Auto',
  modelAutoDescription: 'Decides how long to think',
  modelFast: 'Fast',
  modelFastDescription: 'Answers right away',
  modelThinking: 'Thinking',
  modelThinkingDescription: 'Thinks longer for harder questions',
  effort: 'Effort',
  effortLow: 'Low',
  effortMedium: 'Medium',
  effortHigh: 'High',
  contextStorefront: 'storefront',
  contextStorefrontDescription: 'Workload, Production',
  contextDocsSite: 'docs-site',
  contextDocsSiteDescription: 'Product documentation',
  chooseProject: 'Choose project',
  webSearch: 'Web search',
  deepResearch: 'Deep research',
  createImage: 'Create image'
}

export type ActionApprovalCopy = typeof ACTION_APPROVAL_COPY
