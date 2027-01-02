export const EDGE_ERROR_PAGE_COPY = {
  reason: 'Bad gateway',
  title: "The site's application could not be reached",
  cause:
    'Azion received your request, but the application that serves this site did not accept the connection.',
  advice:
    'Try again in a few minutes. If it keeps happening, let the site owner know and quote the request ID below.',

  requestPath: 'Request path',
  working: 'Working',
  error: 'Error',
  visitorType: 'You',
  visitorName: 'Browser',
  visitorMessage: 'Your browser, where the request started.',
  azionType: 'Azion',
  azionName: 'Data center',
  azionMessage: 'The Azion data center that received your request and answered with this page.',
  applicationType: 'Application',
  applicationName: 'Site application',
  applicationMessage:
    "The application that serves this site, on Azion's infrastructure or on the site's own servers.",

  whatHappened: 'What happened?',
  whatCanIDo: 'What can I do?',
  tryAgain: 'Try again',
  goHomePage: 'Go to home page',
  goBack: 'Go back',

  requestDetails: 'Request details',
  requestId: 'Request ID',
  copyRequestId: 'Copy the request ID',
  requestIdCopied: 'Request ID copied',
  time: 'Time',
  dataCenter: 'Data center',
  host: 'Host',
  servedBy: 'Served by'
}

export type EdgeErrorPageCopy = typeof EDGE_ERROR_PAGE_COPY
