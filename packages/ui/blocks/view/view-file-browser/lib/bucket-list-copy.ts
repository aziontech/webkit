export const BUCKET_LIST_COPY = {
  title: 'Object Storage',
  viewInEvents: 'View in Events',
  description: 'Store files in buckets and serve them from your applications.',
  documentation: 'Documentation',
  documentationAriaLabel: 'Documentation (opens in a new tab)',
  createBucket: 'Create bucket',
  filterBuckets: 'Filter buckets',
  retry: 'Try again',

  columnName: 'Name',
  columnSize: 'Size',
  columnRegion: 'Region',
  columnCreated: 'Created',
  propertyName: 'Name',
  propertyRegion: 'Region',

  bucketDestination: 'Object Storage',
  open: 'Open',
  delete: 'Delete',

  emptyTitle: 'No buckets yet',
  emptyDescription: 'Create a bucket to store files and serve them from your applications.',
  noMatchTitle: 'No matching buckets',
  noMatchDescription: 'No bucket matches these filters. Change or clear them.',
  clearFilters: 'Clear filters',

  deleteTitle: 'Delete bucket',
  deleteWarning: "Once confirmed, this action can't be reversed.",
  deleteConsequence: 'The bucket will be deleted, along with every file in it.'
}

export type BucketListCopy = typeof BUCKET_LIST_COPY
