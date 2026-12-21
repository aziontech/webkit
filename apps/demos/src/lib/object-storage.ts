import { ref, toRaw } from 'vue'

import { sampleConnectors } from '../blocks/view-connectors.sample'
import type { StorageBucket } from '../blocks/view-file-browser.buckets'
import { sampleFolders } from '../blocks/view-file-browser.sample'
import type { FileBrowserEntry } from '../blocks/view-file-browser.vue'
import { downloadFile } from './download'

export interface Bucket {
  name: string
  region: string
  createdAt: string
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
    region: 'US East (Washington)',
    createdAt: '2026-02-11T14:20:05Z',
    modifiedAt: '2026-06-22T19:21:21Z',
    editor: 'Jordan Kim',
    folders: copyOf(sampleFolders)
  },
  {
    name: 'shop-assets',
    region: 'US West (Oregon)',
    createdAt: '2026-04-03T09:12:40Z',
    modifiedAt: '2026-06-10T09:30:12Z',
    editor: 'Priya Patel',
    folders: rebase(BUILD)
  },
  {
    name: 'acme-logs',
    region: 'Europe (Frankfurt)',
    createdAt: '2025-12-01T18:45:31Z',
    modifiedAt: '2026-06-22T16:20:46Z',
    editor: 'Sam Lee',
    folders: rebase('logs/')
  },
  ...sampleConnectors
    .filter((connector) => connector.type === 'storage')
    .map((connector) => ({
      name: connector.target,
      region: 'US East (Washington)',
      createdAt: connector.modifiedAt.toISOString(),
      modifiedAt: connector.modifiedAt.toISOString(),
      editor: connector.lastEditor,
      folders: rebase(BUILD)
    }))
])

export function findBucket(name: unknown): Bucket | undefined {
  return buckets.value.find((bucket) => bucket.name === String(name))
}

const bytesOf = (bucket: Bucket) =>
  Object.values(bucket.folders)
    .flat()
    .reduce((total, entry) => total + (entry.kind === 'file' ? (entry.bytes ?? 0) : 0), 0)

export function bucketRows(): StorageBucket[] {
  return buckets.value.map((bucket) => ({
    name: bucket.name,
    bytes: bytesOf(bucket),
    region: bucket.region,
    createdAt: bucket.createdAt
  }))
}

export function createBucket(name: string): Bucket {
  const now = new Date().toISOString()
  const bucket: Bucket = {
    name,
    region: 'US East (Washington)',
    createdAt: now,
    modifiedAt: now,
    editor: 'Amy Chen',
    folders: { '': [] }
  }
  buckets.value = [...buckets.value, bucket]
  return bucket
}

export function nextBucketName(): string {
  let number = buckets.value.length + 1
  while (findBucket(`bucket-${number}`)) number += 1
  return `bucket-${number}`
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
  let folder = path
  for (const part of file.webkitRelativePath.split('/').slice(0, -1)) {
    addEntry(bucket, folder, { name: `${part}/`, kind: 'folder' })
    folder += `${part}/`
  }
  addEntry(bucket, folder, entry)
}

export function downloadEntry(entry: FileBrowserEntry): string {
  downloadFile(entry.name, contents.get(toRaw(entry)) ?? `${entry.name}\n`)
  return entry.name
}
