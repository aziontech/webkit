import type { CollectionPreferenceColumn } from '../../../../composables/use-collection/lib/types'
import type { CollectionControlsColumnGroup } from '../collection-controls.vue'

interface CollectionControlsColumnGroupView {
  id: string
  label: string
  columns: CollectionPreferenceColumn[]
}

export const groupColumns = (
  columns: readonly CollectionPreferenceColumn[],
  groups: readonly CollectionControlsColumnGroup[]
): CollectionControlsColumnGroupView[] => {
  const last = groups[groups.length - 1]?.id
  const ownerOf = (id: string) => groups.find((group) => group.columns?.includes(id))?.id ?? last
  return groups
    .map((group) => ({
      id: group.id,
      label: group.label,
      columns: columns.filter((column) => ownerOf(column.id) === group.id)
    }))
    .filter((group) => group.columns.length > 0)
}
