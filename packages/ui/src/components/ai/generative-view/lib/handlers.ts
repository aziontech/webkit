export type GenerativeViewHandler = (event: Event) => void

const text = (value: unknown): string => (typeof value === 'string' ? value : '')

function save(href: string, fileName: string): void {
  const link = document.createElement('a')
  link.href = href
  link.download = fileName
  link.rel = 'noopener noreferrer'
  link.target = '_blank'
  link.click()
}

function downloadFile(props: Readonly<Record<string, unknown>>): void {
  const fileName = text(props['fileName']) || 'file'
  const src = text(props['src'])
  if (src) {
    save(src, fileName)
    return
  }
  const content = text(props['content'])
  if (!content) return
  const blob = new Blob([content], { type: text(props['mimeType']) || 'text/plain' })
  const url = URL.createObjectURL(blob)
  save(url, fileName)
  setTimeout(() => URL.revokeObjectURL(url), 0)
}

export function generativeViewHandlers(
  name: string,
  props: Readonly<Record<string, unknown>>
): Record<string, GenerativeViewHandler> {
  if (name === 'FilePreview') return { onDownload: () => downloadFile(props) }
  return {}
}
