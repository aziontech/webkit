import type { CodeEditorMonacoModule } from '@aziontech/ui/code-editor'
import type { TreeItem } from '@aziontech/ui/tree'

import type { DetailSourceFile } from '../detail-source.vue'

export type SourceFileStatus = 'unchanged' | 'added' | 'modified'

export interface SourceDiffStats {
  added: number
  removed: number
}

const LANGUAGES: Record<string, string> = {
  js: 'javascript',
  mjs: 'javascript',
  ts: 'typescript',
  json: 'json',
  css: 'css',
  html: 'html',
  md: 'markdown',
  yaml: 'yaml',
  yml: 'yaml'
}

const GLYPHS: Record<string, string> = {
  js: 'az az-code',
  mjs: 'az az-code',
  ts: 'az az-code',
  json: 'az az-code',
  html: 'az az-code',
  css: 'az az-palette',
  svg: 'az az-image',
  png: 'az az-image',
  webp: 'az az-image'
}

const extension = (path: string) => path.split('.').pop()?.toLowerCase() ?? ''

export const languageOf = (path: string) => LANGUAGES[extension(path)] ?? 'plaintext'

export const fileName = (path: string) => path.split('/').pop() ?? path

export const statusOf = (file: DetailSourceFile): SourceFileStatus => {
  if (file.original === undefined) return 'unchanged'
  if (file.original === '') return 'added'
  return file.original === file.code ? 'unchanged' : 'modified'
}

const linesOf = (code = '') => (code === '' ? [] : code.replace(/[\r\n]+$/, '').split('\n'))

export const lineCount = (code: string) => linesOf(code).length

export const editorLineCount = (code: string) => code.split('\n').length

export const sizeOf = (code: string) => new TextEncoder().encode(code).length

export const diffStats = (file: DetailSourceFile): SourceDiffStats => {
  const before = linesOf(file.original)
  const after = linesOf(file.code)
  const table = Array.from({ length: before.length + 1 }, () =>
    new Array<number>(after.length + 1).fill(0)
  )
  for (let i = before.length - 1; i >= 0; i -= 1) {
    for (let j = after.length - 1; j >= 0; j -= 1) {
      table[i]![j] =
        before[i] === after[j]
          ? table[i + 1]![j + 1]! + 1
          : Math.max(table[i + 1]![j]!, table[i]![j + 1]!)
    }
  }
  const kept = table[0]![0]!
  return { added: after.length - kept, removed: before.length - kept }
}

export const statsLabel = ({ added, removed }: SourceDiffStats) => `+${added} −${removed}`

export const ancestorsOf = (path: string) => {
  const segments = path.split('/').slice(0, -1)
  return segments.map((_, index) => segments.slice(0, index + 1).join('/'))
}

export const childrenOf = (items: TreeItem[], path: string): TreeItem[] | undefined => {
  if (!path) return items
  const folder = items.find(
    (item) => item.children && (item.id === path || path.startsWith(`${item.id}/`))
  )
  if (!folder?.children) return undefined
  return folder.id === path ? folder.children : childrenOf(folder.children, path)
}

export const parentOf = (path: string) => path.split('/').slice(0, -1).join('/')

const byFolderThenName = (a: TreeItem, b: TreeItem) => {
  const aFolder = a.children ? 0 : 1
  const bFolder = b.children ? 0 : 1
  return aFolder - bFolder || a.label.localeCompare(b.label)
}

export const buildTree = (
  files: DetailSourceFile[],
  describe: (file: DetailSourceFile) => string = () => ''
): TreeItem[] => {
  const root: TreeItem[] = []
  const folders = new Map<string, TreeItem>()
  for (const file of files) {
    const segments = file.path.split('/')
    let level = root
    segments.slice(0, -1).forEach((segment, index) => {
      const id = segments.slice(0, index + 1).join('/')
      let folder = folders.get(id)
      if (!folder) {
        folder = { id, label: segment, icon: 'az az-folder', children: [] }
        folders.set(id, folder)
        level.push(folder)
      }
      level = folder.children!
    })
    level.push({
      id: file.path,
      label: fileName(file.path),
      icon: GLYPHS[extension(file.path)] ?? 'az az-file',
      description: describe(file)
    })
  }
  const sort = (items: TreeItem[]): TreeItem[] =>
    items
      .map((item) => (item.children ? { ...item, children: sort(item.children) } : item))
      .sort(byFolderThenName)
  return sort(root)
}

const WORKER_OF_LABEL: Record<string, 'json' | 'css' | 'html' | 'typescript'> = {
  json: 'json',
  css: 'css',
  scss: 'css',
  less: 'css',
  html: 'html',
  handlebars: 'html',
  razor: 'html',
  typescript: 'typescript',
  javascript: 'typescript'
}

export const loadMonaco = async (): Promise<CodeEditorMonacoModule> => {
  const [editor, json, css, html, typescript] = await Promise.all([
    import('monaco-editor/editor/editor.worker?worker'),
    import('monaco-editor/languages/features/json/json.worker?worker'),
    import('monaco-editor/languages/features/css/css.worker?worker'),
    import('monaco-editor/languages/features/html/html.worker?worker'),
    import('monaco-editor/languages/features/typescript/ts.worker?worker')
  ])
  const workers = { json, css, html, typescript }
  globalThis.MonacoEnvironment = {
    getWorker: (_id, label) => {
      const kind = WORKER_OF_LABEL[label]
      return kind ? new workers[kind].default() : new editor.default()
    }
  }
  return await import('monaco-editor')
}
