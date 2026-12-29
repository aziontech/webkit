export const CHAT_DRAWER_COPY = {
  heading: 'AI assistant',
  preview: 'Preview',
  newChat: 'New chat',
  enterFullScreen: 'Enter full screen',
  exitFullScreen: 'Exit full screen',
  conversation: 'Conversation with the AI assistant',
  loadingConversation: 'Loading the conversation',
  connectionInterrupted: 'The connection was interrupted before the response finished.',
  followUps: 'Follow-up questions',
  answerNotSent: 'Your answer was not sent',
  retry: 'Try again',

  askAbout: (workload: string) => `Ask about ${workload}`,
  askAnything: 'Ask the AI assistant',
  startDescription:
    'The assistant reads this workload’s settings and metrics to answer. It cites the documentation it uses.',
  disclaimer:
    'The AI assistant can make mistakes. Check important information before you act on it.',
  thinkingLevel: 'Thinking Level',
  responseSpeed: 'Response speed',
  chooseProject: 'Choose project',

  reconnecting: 'Reconnecting',
  connectionLost: 'Connection lost',
  connectionLostDescription: 'Your messages send when the connection returns.',
  respondingElsewhere: 'Responding in another tab',

  runTool: (name: string) => `Run ${name}?`,
  stoppedResponse: 'You stopped this response.',
  promptVersions: 'Prompt versions',
  feedbackThanks: 'Thanks for your feedback',
  structuredFailed: 'The structured answer failed',
  structuredMismatch: 'The answer did not match the expected format.',
  mediaImage: 'image',
  mediaDocument: 'document',
  mediaAudio: 'audio',
  mediaVideo: 'video',
  mediaLoadsFrom: (media: string) => `This ${media} loads from`,
  loadMedia: (media: string) => `Load ${media}`,

  workloadMissing: 'Workload not found',
  workloadMissingDescription: 'It may have been deleted, or you may not have access to it.',
  agent: 'Agent',
  workloadDetails: 'Workload details',
  status: 'Status',
  domains: 'Domains',
  origin: 'Origin',
  cacheHitRatio: 'Cache hit ratio',
  lastDeployment: 'Last deployment',
  region: 'Region'
}

export type ChatDrawerCopy = typeof CHAT_DRAWER_COPY
