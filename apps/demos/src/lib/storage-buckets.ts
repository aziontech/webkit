import { ref } from 'vue'

export type StorageBucketAccess = 'Read only' | 'Read and write' | 'Restricted'

export interface StorageBucketRecord {
  name: string
  access: StorageBucketAccess
  objects: number
  bytes: number
  owner: string
  modifiedAt: Date
}

const REFERENCE = Date.now()
const HOUR = 3_600_000
const DAY = 24 * HOUR
const MB = 1024 * 1024
const GB = 1024 * MB
const size = (value: number, unit: number) => Math.round(value * unit)

const seed: StorageBucketRecord[] = [
  {
    name: 'acme-assets',
    access: 'Read only',
    objects: 1284,
    bytes: size(3.6, GB),
    owner: 'Jane Doe',
    modifiedAt: new Date(REFERENCE - 3 * HOUR)
  },
  {
    name: 'site-assets',
    access: 'Read only',
    objects: 642,
    bytes: size(812, MB),
    owner: 'Alex Morgan',
    modifiedAt: new Date(REFERENCE - 11 * HOUR)
  },
  {
    name: 'docs-site',
    access: 'Read only',
    objects: 318,
    bytes: size(146, MB),
    owner: 'Sam Lee',
    modifiedAt: new Date(REFERENCE - 2 * DAY)
  },
  {
    name: 'user-uploads',
    access: 'Read and write',
    objects: 20_417,
    bytes: size(48.2, GB),
    owner: 'Priya Patel',
    modifiedAt: new Date(REFERENCE - 4 * DAY)
  },
  {
    name: 'access-logs',
    access: 'Restricted',
    objects: 9_062,
    bytes: size(27.5, GB),
    owner: 'John Smith',
    modifiedAt: new Date(REFERENCE - 9 * DAY)
  },
  {
    name: 'staging-builds',
    access: 'Read and write',
    objects: 211,
    bytes: size(534, MB),
    owner: 'Taylor Reed',
    modifiedAt: new Date(REFERENCE - 23 * DAY)
  },
  {
    name: 'backups',
    access: 'Restricted',
    objects: 46,
    bytes: size(7.9, GB),
    owner: 'Jordan Kim',
    modifiedAt: new Date(REFERENCE - 58 * DAY)
  }
]

export const storageBuckets = ref<StorageBucketRecord[]>(seed)

export function removeStorageBucket(name: string) {
  storageBuckets.value = storageBuckets.value.filter((item) => item.name !== name)
}
