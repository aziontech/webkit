export type GenerativeViewHandler = (event: Event) => void

const text = (value: unknown): string => (typeof value === 'string' ? value : '')

// Firefox and Safari start a blob download asynchronously; revoking at once can cancel it.
const REVOKE_DELAY = 10000

function save(href: string, fileName: string, newTab: boolean): void {
  const link = document.createElement('a')
  link.href = href
  link.download = fileName
  link.rel = 'noopener noreferrer'
  if (newTab) link.target = '_blank'
  link.click()
}

function downloadFile(props: Readonly<Record<string, unknown>>): void {
  const fileName = text(props['fileName']) || 'file'
  const src = text(props['src'])
  if (src) {
    save(src, fileName, true)
    return
  }
  const content = text(props['content'])
  if (!content) return
  const blob = new Blob([content], { type: text(props['mimeType']) || 'text/plain' })
  const url = URL.createObjectURL(blob)
  save(url, fileName, false)
  setTimeout(() => URL.revokeObjectURL(url), REVOKE_DELAY)
}

export function generativeViewHandlers(
  name: string,
  props: Readonly<Record<string, unknown>>
): Record<string, GenerativeViewHandler> {
  if (name === 'FilePreview') return { onDownload: () => downloadFile(props) }
  return {}
}
