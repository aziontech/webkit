export const PRODUCTION_CHECKLIST_COPY = {
  title: 'Ship to production',
  ready: 'Ready for Production',
  progress: (done: number, total: number) => `${done} of ${total}`,
  expand: 'Expand',
  expandLabel: 'Expand the production checklist',
  loadError: (error: string) => `Could not load the checklist. ${error}`,
  retry: 'Try again',
  emptyTitle: 'No steps yet',
  emptyDescription: 'The steps that take this service to production show here.',

  stepDone: 'Done',
  stepNext: 'Next step',
  stepNotStarted: 'Not started',

  drawerDescription:
    'This service is live on a generated hostname. These steps take it to production.',
  doneTag: 'Done',
  done: 'Done'
}

export type ProductionChecklistCopy = typeof PRODUCTION_CHECKLIST_COPY
