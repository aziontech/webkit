import type { SchemaFormSchema } from '@aziontech/ui/schema-form'
import type { FilteringProperty, PropertyFilterQuery } from '@aziontech/ui/use-collection'

import type { CacheSetting } from './detail-version-cache'

/** One device group of the version. */
export interface DeviceGroup {
  /** Record id; empty on a group the drawer adds. */
  id: string
  /** Group name, lowercase letters, numbers and hyphens. */
  name: string
  /** Regular expression matched against the User-Agent. */
  userAgent: string
  /** Who changed it last. */
  author: string
  /** The author's photo URL; empty shows the initials. */
  authorAvatar?: string
  /** When it changed last, as an ISO 8601 string. */
  modifiedAt: string
}

/** A function the instances drawer can pick. */
export interface FunctionOption {
  /** Function id. */
  value: string
  /** Function name. */
  label: string
  /** The JSON schema of its arguments, or null to edit them as JSON. */
  schema: SchemaFormSchema | null
}

/** One functions instance of the version. */
export interface FunctionInstance {
  /** Record id; empty on an instance the drawer adds. */
  id: string
  /** Instance name the rules refer to. */
  name: string
  /** Id of the function it runs. */
  functionId: string
  /** The arguments the function reads as event.args. */
  args: Record<string, unknown>
  /** Whether the instance runs. */
  active: boolean
  /** Who changed it last. */
  author: string
  /** The author's photo URL; empty shows the initials. */
  authorAvatar?: string
  /** When it changed last, as an ISO 8601 string. */
  modifiedAt: string
}

/** The data and request state of one list tab. */
export interface VersionDetailListState<T> {
  /** The records; left out or empty, the tab shows its empty state. */
  records?: T[]
  /** The records are loading: the table draws skeleton rows. */
  loading?: boolean
  /** A submit is running: the drawer buttons load. */
  saving?: boolean
  /** Why the last submit failed; the drawer stays open and shows it. */
  error?: string
  /** The remove request is in flight: the dialog stays open and Remove spins; when it ends with no `deleteError`, the dialog and the drawer close. */
  deleting?: boolean
  /** Why the remove was refused, shown in the dialog, which stays open for another try. */
  deleteError?: string
}

/** One file of the version's bucket. */
export interface SourceFile {
  /** File size in bytes. */
  bytes: number
  /** File extension, which picks the glyph. */
  ext: string
  /** When it changed last, as an ISO 8601 string. */
  modifiedAt: string
  /** Who changed it last. */
  author: string
}

/** One folder of the version's bucket. */
export interface SourceFolder {
  /** What the folder holds. */
  children: SourceTree
}

/** A file or a folder of the Source tab. */
export type SourceTreeEntry = SourceFile | SourceFolder

/** Files and folders, keyed by name; a folder name ends with a slash. */
export interface SourceTree {
  [name: string]: SourceTreeEntry
}

/** The Source tab's bucket and what it holds. */
export interface VersionDetailSource {
  /** Name of the bucket the version serves its files from. */
  bucket: string
  /** The files and folders at its root. */
  files: SourceTree
}

export const isSourceFolder = (entry: SourceTreeEntry | undefined): entry is SourceFolder =>
  Boolean(entry && 'children' in entry)

/** The list tabs the page renders when their slot is left out. */
export interface VersionDetailLists {
  /** The Source tab; left out, it says there are no source files. */
  source?: VersionDetailSource
  /** The Device Groups tab. */
  deviceGroups?: VersionDetailListState<DeviceGroup>
  /** The Cache Settings tab. */
  cacheSettings?: VersionDetailListState<CacheSetting>
  /** The Functions Instances tab, with the functions its drawer picks from. */
  functionInstances?: VersionDetailListState<FunctionInstance> & { functions?: FunctionOption[] }
}

/** A list tab the page renders, as named in its events. */
export type VersionDetailList = VersionDetailItem['list'] | 'source'

/** The payload of `item-submit` and `item-remove`. */
export type VersionDetailItem =
  | { list: 'device-groups'; record: DeviceGroup }
  | { list: 'cache-settings'; record: CacheSetting }
  | { list: 'functions-instances'; record: FunctionInstance }

/** The props every list tab takes. */
export interface RecordListProps<T> extends VersionDetailListState<T> {
  /** The version is not an editable draft: no add action and a read-only drawer. */
  readonly?: boolean
}

const fieldOf = (row: object, key: string): unknown =>
  Object.entries(row).find(([name]) => name === key)?.[1]

export function filterProperties(
  columns: { accessorKey?: string; header?: unknown }[],
  rows: object[]
): FilteringProperty[] {
  return columns.flatMap((column): FilteringProperty[] => {
    const key = column.accessorKey
    if (!key || typeof column.header !== 'string') return []
    if (key === 'modifiedAt') return [{ key, label: column.header, type: 'date' as const }]
    const raw = rows.map((row) => fieldOf(row, key)).filter((value) => value !== undefined)
    if (raw.some((value) => typeof value === 'boolean')) return []
    const values = [...new Set(raw.map(String))].filter(Boolean)
    const options =
      values.length > 1 && values.length <= 8
        ? values.sort((a, b) => a.localeCompare(b)).map((value) => ({ value }))
        : undefined
    return [{ key, label: column.header, ...(options ? { options } : {}) }]
  })
}

export function isFiltered(query: PropertyFilterQuery): boolean {
  return query.tokens.length > 0 || (query.groups ?? []).some((group) => group.tokens.length > 0)
}

export const emptyFilter = (): PropertyFilterQuery => ({ tokens: [], operation: 'and' })
