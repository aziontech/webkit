import {
  type CollectionView,
  type FilteringProperty,
  useCollection,
  type UseCollectionReturn
} from '@aziontech/ui/use-collection'
import { computed, type ComputedRef, ref, watch } from 'vue'

import { tablePreferences } from '../lib/table-preferences'
import { sampleApplications } from './view-card.sample'
import type { CardViewApplication, CardViewProps } from './view-card.vue'

/** A field a card can show, as label and value. */
export interface CardViewField {
  /** The application key the field reads. */
  id: Exclude<keyof CardViewApplication, 'id' | 'name' | 'framework'>
  /** The field label. */
  header: string
}

/** A column of the list, and the card field of the same key. */
export interface CardViewColumn {
  /** The application key the column reads. */
  id: 'name' | CardViewField['id']
  /** The key the table reads the cell from. */
  accessorKey: string
  /** The column header and the card field label. */
  header: string
  /** Sorts the list on header click. */
  sortable: boolean
  /** Whether the preferences can hide it; the name always shows. */
  hideable: boolean
}

const FIELD_HEADERS: Record<CardViewField['id'], string> = {
  status: 'Status',
  domain: 'Domain',
  region: 'Region',
  requests: 'Requests in 24h',
  owner: 'Owner'
}
const fields = (Object.keys(FIELD_HEADERS) as CardViewField['id'][]).map((id): CardViewField => ({
  id,
  header: FIELD_HEADERS[id]
}))
const columns: CardViewColumn[] = [
  { id: 'name', accessorKey: 'name', header: 'Name', sortable: true, hideable: false },
  ...fields.map((field) => ({
    ...field,
    accessorKey: field.id,
    sortable: field.id !== 'domain',
    hideable: true
  }))
]

const properties: FilteringProperty[] = [
  { key: 'name', label: 'Name' },
  {
    key: 'status',
    label: 'Status',
    options: [{ value: 'Active' }, { value: 'Degraded' }, { value: 'Inactive' }]
  },
  {
    key: 'region',
    label: 'Region',
    options: [{ value: 'sa-east' }, { value: 'us-east' }, { value: 'eu-west' }]
  },
  { key: 'requests', label: 'Requests in 24h', type: 'number' }
]

export interface UseViewCardReturn {
  /** The filter, page, preferences and selection over the applications. */
  collection: UseCollectionReturn<CardViewApplication, CardViewColumn>
  /** The first load or a failure: the controls are disabled. */
  blocked: ComputedRef<boolean>
  /** The fields every card shows, in order. */
  shownFields: ComputedRef<CardViewField[]>
  /** The saved layout: a list, or cards. */
  view: ComputedRef<CollectionView>
  /** Drops the selected applications from the list and returns them. */
  removeSelected: () => CardViewApplication[]
}

export function useViewCard(source: () => CardViewProps): UseViewCardReturn {
  const applications = computed<CardViewApplication[]>(
    () => source().applications ?? (source().loading || source().error ? [] : sampleApplications)
  )
  const items = ref<CardViewApplication[]>([])
  watch(
    applications,
    (next) => {
      items.value = [...next]
    },
    { immediate: true }
  )

  const blocked = computed(
    () => (!!source().loading && items.value.length === 0) || !!source().error
  )

  const defaultText = source().defaultText
  const collection = useCollection({
    items,
    columns,
    filtering: { fields: ['name', 'domain', 'owner'] },
    propertyFiltering: {
      properties,
      defaultQuery: {
        tokens: defaultText ? [{ operator: ':', value: defaultText }] : [],
        operation: 'and'
      }
    },
    pagination: { pageSize: 12, pageSizeOptions: [12, 24, 48] },
    selection: { mode: 'multiple' },
    preferences: tablePreferences('applications', { columns: [{ id: 'owner', visible: false }] }),
    url: true
  })

  const shownFields = computed(() =>
    collection.preferences.value.columns
      .filter((column) => column.visible)
      .map((column) => fields.find((field) => field.id === column.id))
      .filter((field): field is CardViewField => field !== undefined)
  )

  const removeSelected = () => {
    const deleted = [...collection.selectedItems.value]
    const doomed = new Set(deleted.map((item) => item.id))
    items.value = items.value.filter((item) => !doomed.has(item.id))
    collection.clearSelection()
    return deleted
  }

  const view = computed<CollectionView>(() => collection.preferences.value.view)

  return { collection, blocked, shownFields, view, removeSelected }
}
