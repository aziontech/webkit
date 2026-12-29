export const ACTION_APPROVAL_COPY = {
  heading: 'AI assistant',
  conversation: 'Conversation with the AI assistant',
  emptyTitle: 'Nothing to approve',
  emptyDescription:
    'Ask the assistant for a change. It shows here for you to approve before it runs.',
  connectionInterrupted: 'The connection was interrupted before the response finished.',
  runTool: (name: string) => `Run ${name}?`,
  actionAgain: (verb: string) => `${verb} again`,
  retry: 'Try again',
  structuredFailed: 'The structured answer failed',
  structuredMismatch: 'The answer did not match the expected format.',
  decisionNotSent: 'Your decision was not sent',

  thinkingLevel: 'Thinking Level',
  chooseProject: 'Choose project'
}

export type ActionApprovalCopy = typeof ACTION_APPROVAL_COPY
