import {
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
  id: Exclude<keyof CardViewApplication, 'id' | 'name'>
  /** The field label. */
  header: string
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

const propertiesOf = (copy: CardCopy): FilteringProperty[] => [
  { key: 'name', label: copy.fieldName },
  {
    key: 'status',
    label: copy.fieldStatus,
    options: [{ value: 'Active' }, { value: 'Degraded' }, { value: 'Inactive' }]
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
  collection: UseCollectionReturn<CardViewApplication, CardViewField>
  /** The first load or a failure: the controls are disabled. */
  blocked: ComputedRef<boolean>
  /** The fields every card shows, in order. */
  shownFields: ComputedRef<CardViewField[]>
  /** Drops the selected applications from the list and returns them. */
  removeSelected: () => CardViewApplication[]
}

export function useViewCard(source: () => CardViewProps, copy: () => CardCopy): UseViewCardReturn {
  const fields = computed(() => fieldsOf(copy()))
  const properties = computed(() => propertiesOf(copy()))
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
    columns: fields,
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
      storageKey: 'applications-cards',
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

  return { collection, blocked, shownFields, removeSelected }
}
