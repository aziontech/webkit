export const CONFIGURABLE_COPY = {
  title: 'Traffic overview',
  description: 'Requests, regions, errors and response time for the period, in the layout you set.',
  loadError: (error: string) => `Could not load the traffic overview. ${error}`,
  retry: 'Try again',
  gridLabel: 'Traffic overview cards',

  emptyTitle: 'No requests yet',
  emptyDescription:
    'Requests, regions, errors and response time appear here once a service serves its first request.',
  createApplication: 'Create application',

  editHelp:
    'Drag a card by its handle to move it, or by its corner to resize it. Focus a handle to use the arrow keys. On a narrow screen, use Move up and Move down.',
  resetLayout: 'Reset layout',
  editLayout: 'Edit layout',
  done: 'Done',
  layoutReset: 'Layout reset to the default.',
  cardMoved: (title: string, position: number, count: number) =>
    `${title} moved to position ${position} of ${count}.`,

  moveCard: (title: string) => `Move ${title}`,
  moveCardUp: (title: string) => `Move ${title} up`,
  moveCardDown: (title: string) => `Move ${title} down`,
  resizeCard: (title: string) => `Resize ${title}`,
  cardEmptyTitle: 'No requests yet',
  cardEmptyDescription: 'Metrics appear here once a service serves requests.',

  requestsTitle: 'Requests over time',
  requestsHint: 'Requests served by every service, per interval.',
  regionsTitle: 'Requests by region',
  regionsHint: 'Share of requests by the region that served them.',
  transferTitle: 'Data transferred',
  transferHint: 'Data delivered to clients and received from them, per interval.',
  errorsTitle: 'Errors by status',
  errorsHint: 'Requests that ended in a client or server error, per interval.',
  sourcesTitle: 'Top sources',
  sourcesHint: 'The services that received the most requests in the period.',
  latencyTitle: 'Response time',
  latencyHint: 'Time to the first byte at the 95th percentile, per interval.'
}

export type ConfigurableCopy = typeof CONFIGURABLE_COPY
