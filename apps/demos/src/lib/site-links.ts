const SITE_PATHS: Record<string, string> = {
  'https://www.azion.com/en/': '/site',
  'https://www.azion.com/en/pricing/': '/site/pricing',
  'https://www.azion.com/en/blog/': '/site/blog',
  'https://www.azion.com/en/contact/': '/site/contact',
  'https://www.azion.com/en/products/sql-database/': '/site/products/sql-database',
  'https://www.azion.com/en/documentation/': '/docs',
  'https://www.azion.com/en/documentation/platform/sql-database/': '/docs',
  'https://www.azion.com/en/documentation/changelog/': '/docs/changelog'
}

const isPlainObject = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && Object.getPrototypeOf(value) === Object.prototype

function remap(value: unknown): unknown {
  if (typeof value === 'string') return SITE_PATHS[value] ?? value
  if (Array.isArray(value)) return value.map(remap)
  if (isPlainObject(value)) {
    return Object.fromEntries(Object.entries(value).map(([key, entry]) => [key, remap(entry)]))
  }
  return value
}

export function withSitePaths<T>(value: T): T {
  return remap(value) as T
}
