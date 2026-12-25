import {
  type CollectionView,
  type FilteringProperty,
  useCollection,
  type UseCollectionReturn
} from '@aziontech/ui/use-collection'
import { computed, type ComputedRef, ref, watch } from 'vue'

import type { CardCopy } from './view-card.card-copy'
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
  /** Smallest width in pixels the column shrinks to; left out, it shrinks to its header. */
  minWidth?: number
}

const FIELD_KEYS = {
  status: 'fieldStatus',
  domain: 'fieldDomain',
  region: 'fieldRegion',
  requests: 'fieldRequests',
  owner: 'fieldOwner'
} as const satisfies Record<CardViewField['id'], keyof CardCopy>

const fieldsOf = (copy: CardCopy) =>
  (Object.keys(FIELD_KEYS) as CardViewField['id'][]).map((id): CardViewField => ({
    id,
    header: copy[FIELD_KEYS[id]]
  }))

const columnsOf = (copy: CardCopy): CardViewColumn[] => [
  { id: 'name', accessorKey: 'name', header: copy.fieldName, sortable: true, hideable: false },
  ...fieldsOf(copy).map((field) => ({
    ...field,
    accessorKey: field.id,
    sortable: field.id !== 'domain',
    hideable: true,
    ...(field.id === 'status' && { minWidth: 120 })
  }))
]

const propertiesOf = (copy: CardCopy): FilteringProperty[] => [
  { key: 'name', label: copy.fieldName },
  {
    key: 'status',
    label: copy.fieldStatus,
    options: (['Active', 'Degraded', 'Inactive'] as const).map((value) => ({
      value,
      label: copy.statusLabel(value)
    }))
  },
  {
    key: 'region',
    label: copy.fieldRegion,
    options: [{ value: 'sa-east' }, { value: 'us-east' }, { value: 'eu-west' }]
  },
  { key: 'requests', label: copy.fieldRequests, type: 'number' }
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

export function useViewCard(source: () => CardViewProps, copy: () => CardCopy): UseViewCardReturn {
  const fields = computed(() => fieldsOf(copy()))
  const properties = computed(() => propertiesOf(copy()))
  const columns = computed(() => columnsOf(copy()))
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
    preferences: {
      storageKey: 'applications',
      defaults: { columns: [{ id: 'owner', visible: false }] }
    },
    url: true
  })

  const shownFields = computed(() =>
    collection.preferences.value.columns
      .filter((column) => column.visible)
      .map((column) => fields.value.find((field) => field.id === column.id))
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
