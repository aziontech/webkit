const STATIC_FOLDERS = /^\/(llms|docs|media|logos)\//
const FILE_EXTENSION = /\.[a-z0-9]+$/i

export function isClientRoute(href: string | null): href is string {
  if (!href || !href.startsWith('/') || href.startsWith('//')) return false
  const path = href.split(/[?#]/, 1)[0] ?? ''
  return !STATIC_FOLDERS.test(path) && !FILE_EXTENSION.test(path)
}
