import { ref, toRaw } from 'vue'

import { sampleConnectors } from '../blocks/view-connectors.sample'
import { sampleFolders } from '../blocks/view-file-browser.sample'
import type { FileBrowserEntry } from '../blocks/view-file-browser.vue'
import { downloadFile } from './download'

export interface Bucket {
  name: string
  modifiedAt: string
  editor: string
  folders: Record<string, FileBrowserEntry[]>
}

const BUILD = '20260622162046/'

const rebase = (prefix: string): Record<string, FileBrowserEntry[]> =>
  Object.fromEntries(
    Object.entries(sampleFolders)
      .filter(([path]) => path.startsWith(prefix))
      .map(([path, entries]) => [path.slice(prefix.length), entries.map((entry) => ({ ...entry }))])
  )

const copyOf = (folders: Record<string, FileBrowserEntry[]>) =>
  Object.fromEntries(
    Object.entries(folders).map(([path, entries]) => [path, entries.map((entry) => ({ ...entry }))])
  )

export const buckets = ref<Bucket[]>([
  {
    name: 'web-app-assets',
    modifiedAt: '2026-06-22T19:21:21Z',
    editor: 'Jordan Kim',
    folders: copyOf(sampleFolders)
  },
  {
    name: 'shop-assets',
    modifiedAt: '2026-06-10T09:30:12Z',
    editor: 'Priya Patel',
    folders: rebase(BUILD)
  },
  {
    name: 'acme-logs',
    modifiedAt: '2026-06-22T16:20:46Z',
    editor: 'Sam Lee',
    folders: rebase('logs/')
  },
  ...sampleConnectors
    .filter((connector) => connector.type === 'storage')
    .map((connector) => ({
      name: connector.target,
      modifiedAt: connector.modifiedAt.toISOString(),
      editor: connector.lastEditor,
      folders: rebase(BUILD)
    }))
])

export function findBucket(name: unknown): Bucket | undefined {
  return buckets.value.find((bucket) => bucket.name === String(name))
}

export function bucketEntries(): FileBrowserEntry[] {
  return buckets.value.map((bucket) => ({
    name: `${bucket.name}/`,
    kind: 'folder',
    modifiedAt: bucket.modifiedAt,
    editor: bucket.editor
  }))
}

export function createBucket(name: string): Bucket {
  const bucket: Bucket = {
    name,
    modifiedAt: new Date().toISOString(),
    editor: 'Amy Chen',
    folders: { '': [] }
  }
  buckets.value = [...buckets.value, bucket]
  return bucket
}

export function removeBucket(name: string) {
  buckets.value = buckets.value.filter((bucket) => bucket.name !== name)
}

export function addEntry(bucket: Bucket, path: string, entry: FileBrowserEntry) {
  const entries = bucket.folders[path] ?? []
  bucket.folders[path] = [...entries.filter((item) => item.name !== entry.name), entry]
  if (entry.kind === 'folder') bucket.folders[path + entry.name] ??= []
}

export function removeEntry(bucket: Bucket, path: string, name: string) {
  bucket.folders[path] = (bucket.folders[path] ?? []).filter((entry) => entry.name !== name)
  if (name.endsWith('/')) {
    const prefix = path + name
    for (const key of Object.keys(bucket.folders)) {
      if (key.startsWith(prefix)) delete bucket.folders[key]
    }
  }
}

const contents = new WeakMap<FileBrowserEntry, Blob>()

export function addFile(bucket: Bucket, path: string, file: File, editor: string) {
  const entry: FileBrowserEntry = {
    name: file.name,
    kind: 'file',
    bytes: file.size,
    modifiedAt: new Date().toISOString(),
    editor
  }
  contents.set(entry, file)
  addEntry(bucket, path, entry)
}

export function downloadEntry(entry: FileBrowserEntry): string {
  downloadFile(entry.name, contents.get(toRaw(entry)) ?? `${entry.name}\n`)
  return entry.name
}
