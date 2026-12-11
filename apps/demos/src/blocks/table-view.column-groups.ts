import type { CollectionPreferenceColumn } from '@aziontech/ui/use-collection'

/** One group of the Columns menu; `columns` lists the column ids it owns, ahead of the built-in sorting. */
export interface ColumnGroup {
  /** Stable key of the group. */
  id: string
  /** The group's heading in the menu. */
  label: string
  /** Column ids this group owns. */
  columns?: string[]
}

/** A group with the columns it shows. */
export interface ColumnGroupView {
  /** Stable key of the group. */
  id: string
  /** The group's heading in the menu. */
  label: string
  /** The columns of the group, in the order the table declares them. */
  columns: CollectionPreferenceColumn[]
}

export const GENERAL_GROUP: ColumnGroup = { id: 'general', label: 'General' }
export const SETTINGS_GROUP: ColumnGroup = { id: 'settings', label: 'Settings' }
export const ACTIVITY_GROUP: ColumnGroup = { id: 'activity', label: 'Activity' }

export const DEFAULT_COLUMN_GROUPS: ColumnGroup[] = [GENERAL_GROUP, SETTINGS_GROUP, ACTIVITY_GROUP]

const GENERAL_KEYS = new Set([
  'name',
  'key',
  'id',
  'version',
  'description',
  'domain',
  'subject',
  'repository',
  'email'
])

const ACTIVITY_KEYS = new Set([
  'status',
  'state',
  'modifiedAt',
  'createdAt',
  'deployedAt',
  'expiresAt',
  'lastUsedAt'
])

const builtInGroupOf = (id: string): string => {
  if (GENERAL_KEYS.has(id)) return GENERAL_GROUP.id
  if (ACTIVITY_KEYS.has(id)) return ACTIVITY_GROUP.id
  return SETTINGS_GROUP.id
}

export const groupColumns = (
  columns: readonly CollectionPreferenceColumn[],
  groups: readonly ColumnGroup[] = DEFAULT_COLUMN_GROUPS
): ColumnGroupView[] => {
  const known = new Set(groups.map((group) => group.id))
  const last = groups[groups.length - 1]?.id
  const ownerOf = (id: string): string | undefined => {
    const declared = groups.find((group) => group.columns?.includes(id))?.id
    if (declared) return declared
    const builtIn = builtInGroupOf(id)
    return known.has(builtIn) ? builtIn : last
  }
  return groups
    .map((group) => ({
      id: group.id,
      label: group.label,
      columns: columns.filter((column) => ownerOf(column.id) === group.id)
    }))
    .filter((group) => group.columns.length > 0)
}
