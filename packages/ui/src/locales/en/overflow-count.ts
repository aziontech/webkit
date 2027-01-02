export const overflowCount = {
  noun: {
    one: 'item',
    other: 'items'
  },
  summary: '{count} {noun}',
  paged: '{shown} of {count} {noun}',
  showAll: {
    one: 'Show {count} {noun}',
    other: 'Show all {count} {noun}'
  },
  search: 'Search',
  noMatch: 'Nothing matches “{query}”',
  loadMore: 'Load {count} more'
} as const
