import type { ArtifactCanvasType } from '../artifact-canvas.vue'

const TYPE_ICONS: Readonly<Record<ArtifactCanvasType, string>> = {
  code: 'az az-code',
  table: 'az az-table',
  document: 'az az-file'
}

const EXTENSION_ICONS: Readonly<Record<string, string>> = {
  sql: 'az az-sql',
  json: 'az az-json',
  md: 'az az-markdown',
  mdx: 'az az-markdown',
  markdown: 'az az-markdown',
  html: 'az az-html',
  htm: 'az az-html',
  sh: 'az az-terminal',
  csv: 'az az-table',
  tsv: 'az az-table',
  xlsx: 'az az-file-excel',
  pdf: 'az az-file-pdf',
  doc: 'az az-file-word',
  docx: 'az az-file-word',
  png: 'az az-image',
  jpg: 'az az-image',
  jpeg: 'az az-image',
  gif: 'az az-image',
  webp: 'az az-image',
  svg: 'az az-image'
}

export function artifactCanvasIcon(type: ArtifactCanvasType, title: string): string {
  const match = /\.([a-z0-9]+)$/i.exec(title.trim())
  const extension = match?.[1]?.toLowerCase() ?? ''
  if (Object.prototype.hasOwnProperty.call(EXTENSION_ICONS, extension)) {
    return EXTENSION_ICONS[extension] ?? TYPE_ICONS[type]
  }
  return TYPE_ICONS[type] ?? TYPE_ICONS.document
}
