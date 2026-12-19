export const ERROR_PAGE_COPY = {
  heading: (code: number) => `Error ${code}`,
  title: 'Page not found',
  description: 'There is nothing at this address. Check the URL or head back to the start.',
  goHome: 'Go to home',
  docs: 'Docs',
  docsNewTab: 'Docs (opens in a new tab)',

  code: 'Code',
  requestId: 'ID',
  copyRequestId: 'Copy the request ID',
  requestIdCopied: 'Request ID copied'
}

export type ErrorPageCopy = typeof ERROR_PAGE_COPY
