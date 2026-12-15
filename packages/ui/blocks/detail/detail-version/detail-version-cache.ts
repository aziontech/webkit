import type { VersionCopy } from './version-copy'

/** One cache setting of the version. */
export type CacheSetting = {
  id: string
  name: string
  browserBehavior: string
  browserMaxAge: number
  edgeBehavior: string
  edgeMaxAge: number
  staleCache: boolean
  largeFileCache: boolean
  largeFileOffset: number
  tieredCache: boolean
  tieredTopology: string
  varyByMethod: string[]
  queryStringBehavior: string
  queryStringFields: string
  cookieBehavior: string
  cookieNames: string
  deviceBehavior: string
  deviceGroups: string[]
  author: string
  /** The author's photo URL; empty shows the initials. */
  authorAvatar?: string
  modifiedAt: string
}

/** The fields the drawer edits. */
export type CacheSettingForm = Omit<CacheSetting, 'id' | 'author' | 'authorAvatar' | 'modifiedAt'>

export const browserBehaviors = (copy: VersionCopy) => [
  { value: 'honor', label: copy.behaviorHonor },
  { value: 'override', label: copy.behaviorOverride },
  { value: 'no-cache', label: copy.behaviorNoCache }
]
export const edgeBehaviors = (copy: VersionCopy) => [
  { value: 'honor', label: copy.behaviorHonor },
  { value: 'override', label: copy.behaviorOverride }
]
export const topologies = (copy: VersionCopy) => [
  { value: 'nearest-region', label: copy.topologyNearest },
  { value: 'north-america', label: copy.topologyNorthAmerica },
  { value: 'europe', label: copy.topologyEurope }
]
export const varyBehaviors = (copy: VersionCopy) => [
  { value: 'ignore', label: copy.varyIgnore },
  { value: 'all', label: copy.varyAll },
  { value: 'allowlist', label: copy.varyAllowlist },
  { value: 'denylist', label: copy.varyDenylist }
]
export const deviceBehaviors = (copy: VersionCopy) => [
  { value: 'ignore', label: copy.varyIgnore },
  { value: 'allowlist', label: copy.deviceAllowlist }
]
const asOptions = (values: string[]) => values.map((value) => ({ value, label: value }))
export const methods = asOptions(['POST', 'OPTIONS'])
export const deviceGroupOptions = asOptions(['mobile', 'tablet', 'crawlers'])

export const labelOf = (options: { value: string; label: string }[]) => (value: unknown) =>
  options.find((option) => option.value === value)?.label ?? String(value ?? '')
export const methodsLabel = (values: unknown[] | undefined) =>
  values?.length ? values.join(', ') : ''
export const deviceGroupsLabel = (values: unknown[] | undefined) =>
  values?.length ? values.join(', ') : ''

export const cacheSummary = (copy: VersionCopy, behavior: string, maxAge: number) => {
  if (behavior === 'honor') return copy.cacheOriginHeaders
  if (behavior === 'no-cache') return copy.cacheNoCache
  if (maxAge % 86400 === 0) return copy.cacheDays(maxAge / 86400)
  if (maxAge % 3600 === 0) return copy.cacheHours(maxAge / 3600)
  return copy.cacheSeconds(maxAge)
}

export const blankSetting = (): CacheSettingForm => ({
  name: '',
  browserBehavior: 'honor',
  browserMaxAge: 0,
  edgeBehavior: 'override',
  edgeMaxAge: 60,
  staleCache: false,
  largeFileCache: false,
  largeFileOffset: 1024,
  tieredCache: false,
  tieredTopology: 'nearest-region',
  varyByMethod: [],
  queryStringBehavior: 'ignore',
  queryStringFields: '',
  cookieBehavior: 'ignore',
  cookieNames: '',
  deviceBehavior: 'ignore',
  deviceGroups: []
})
