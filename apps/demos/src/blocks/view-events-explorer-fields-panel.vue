<script setup lang="ts">
  import Accordion from '@aziontech/ui/accordion'
  import type { FilterMenuValue } from '@aziontech/ui/filter-menu'
  import IconButton from '@aziontech/ui/icon-button'
  import Input from '@aziontech/ui/input'
  import ScrollArea from '@aziontech/ui/scroll-area'
  import Tag from '@aziontech/ui/tag'
  import Tooltip from '@aziontech/ui/tooltip'
  import { computed, ref, watch } from 'vue'

  import {
    canFilterField,
    countFieldValues,
    type EventRow,
    holdsValue,
    sameValue
  } from './view-events-explorer.event-log'
  import { EVENTS_EXPLORER_COPY, type EventsExplorerCopy } from './view-events-explorer.events-explorer-copy'
  import { useFieldRowFocus } from './view-events-explorer.use-field-row-focus'
  import type {
    EventsExplorerField,
    EventsExplorerFieldCategory,
    EventsExplorerFilters
  } from './view-events-explorer.vue'
  import FieldRow from './view-events-explorer-field-row.vue'

  export interface FieldsPanelProps {
    /** Every field, in order. */
    fields: EventsExplorerField[]
    /** The categories that group the hidden fields. */
    categories: EventsExplorerFieldCategory[]
    /** The matching events, the source of the value counts. */
    events: EventRow[]
    /** Ids of the optional fields shown as columns. */
    shownColumns: string[]
    /** Whether the value counts are known: the events are loading, or failed to load. */
    countState?: 'ready' | 'loading' | 'unknown'
    /** Copy that replaces the English defaults, key by key. */
    labels?: Partial<EventsExplorerCopy>
  }

  const props = withDefaults(defineProps<FieldsPanelProps>(), {
    labels: () => ({}),
    countState: 'ready'
  })

  const emit = defineEmits<{
    'toggle-column': [id: string]
  }>()

  const filters = defineModel<EventsExplorerFilters>('filters', { required: true })
  const open = defineModel<boolean>('open', { required: true })

  const copy = computed<EventsExplorerCopy>(() => ({ ...EVENTS_EXPLORER_COPY, ...props.labels }))

  const fieldSearch = ref('')

  const matchesFieldSearch = (field: EventsExplorerField) => {
    const term = fieldSearch.value.trim().toLowerCase()
    if (!term) return true
    return field.label.toLowerCase().includes(term) || field.id.toLowerCase().includes(term)
  }

  const coreFields = computed(() => props.fields.filter((field) => field.core))
  const optionalFields = computed(() => props.fields.filter((field) => !field.core))

  const shownFields = computed<Array<EventsExplorerField & { locked?: boolean }>>(() => [
    ...coreFields.value.filter(matchesFieldSearch).map((field) => ({ ...field, locked: true })),
    ...optionalFields.value.filter(
      (field) => props.shownColumns.includes(field.id) && matchesFieldSearch(field)
    )
  ])

  const fieldCategories = computed(() =>
    props.categories
      .map((category) => ({
        ...category,
        fields: optionalFields.value.filter(
          (field) =>
            field.category === category.id &&
            !props.shownColumns.includes(field.id) &&
            matchesFieldSearch(field)
        )
      }))
      .filter((category) => category.fields.length)
  )

  const hasFieldMatches = computed(
    () => shownFields.value.length > 0 || fieldCategories.value.length > 0
  )

  const categoryFilterCount = (category: { fields: EventsExplorerField[] }) =>
    category.fields.filter((field) => filters.value[field.id]?.length).length

  const defaultCategories = () => props.categories.slice(0, 1).map(({ id }) => id)

  const openCategories = ref(defaultCategories())

  watch(
    () => props.fields.map((field) => field.id).join(' '),
    () => {
      openCategories.value = defaultCategories()
    }
  )

  const collapsedBeforeSearch = ref<string[] | null>(null)
  watch(fieldSearch, (term, previous) => {
    const searching = Boolean(term.trim())
    if (searching && !previous.trim()) collapsedBeforeSearch.value = [...openCategories.value]
    if (searching) {
      openCategories.value = fieldCategories.value.map((category) => category.id)
      return
    }
    openCategories.value = collapsedBeforeSearch.value ?? defaultCategories()
    collapsedBeforeSearch.value = null
  })

  const fieldCounts = computed(() =>
    Object.fromEntries(
      props.fields.map((field) => [field.id, countFieldValues(props.events, field.id)])
    )
  )

  const panelEl = ref<HTMLElement | null>(null)
  const searchEl = ref<InstanceType<typeof Input> | null>(null)
  const { moveField } = useFieldRowFocus(panelEl, () => searchEl.value?.focus())

  const toggleColumn = (id: string, list: EventsExplorerField[]) =>
    moveField(
      id,
      list.map((field) => field.id),
      () => emit('toggle-column', id)
    )

  const toggleFieldValue = (id: string, value: FilterMenuValue) => {
    const current = filters.value[id] ?? []
    const next = holdsValue(current, value)
      ? current.filter((applied) => !sameValue(applied, value))
      : [...current, value]
    filters.value = { ...filters.value, [id]: next }
  }
</script>

<template>
  <div
    ref="panelEl"
    class="flex min-h-0 w-full flex-1 flex-col bg-(--bg-surface)"
  >
    <div
      class="flex flex-col gap-(--spacing-sm) border-b border-(--border-default) p-(--spacing-sm)"
    >
      <div class="flex min-h-(--height-control-md) items-center justify-between gap-(--spacing-xs)">
        <h2 class="m-0 text-heading-2xs text-(--text-default)">{{ copy.fieldsAriaLabel }}</h2>
        <Tooltip :content="copy.hideFieldsAriaLabel">
          <IconButton
            icon="az az-panel-left-close"
            variant="ghost"
            size="small"
            :aria-label="copy.hideFieldsAriaLabel"
            @click="open = false"
          />
        </Tooltip>
      </div>
      <Input
        ref="searchEl"
        v-model="fieldSearch"
        size="medium"
        class="w-full"
        :placeholder="copy.searchFields"
        :aria-label="copy.searchFields"
        autocomplete="off"
        :spellcheck="false"
      >
        <template #leading>
          <i
            class="az az-search"
            aria-hidden="true"
          />
        </template>
      </Input>
    </div>

    <ScrollArea
      fade
      tabindex="-1"
      class="min-h-0 flex-1"
    >
      <div class="p-(--spacing-xs)">
        <div
          class="flex items-baseline justify-between gap-(--spacing-xs) px-(--spacing-xs) pb-(--spacing-2xs) pt-(--spacing-2xs)"
        >
          <span class="text-label-sm text-(--text-muted)">{{ copy.shownFields }}</span>
          <span class="text-label-sm text-(--text-muted)">{{ copy.fieldValues }}</span>
        </div>

        <FieldRow
          v-for="field in shownFields"
          :key="field.id"
          :field="field"
          checked
          :count="fieldCounts[field.id] ?? 0"
          :labels="labels"
          :filterable="canFilterField(field)"
          :events="events"
          :applied="filters[field.id] ?? []"
          :count-state="countState"
          @toggle-column="toggleColumn(field.id, shownFields)"
          @toggle-value="(value) => toggleFieldValue(field.id, value)"
        />

        <div
          v-if="fieldCategories.length"
          class="mt-(--spacing-xs)"
        >
          <Accordion
            v-model="openCategories"
            type="multiple"
            size="medium"
            icon-position="leading"
          >
            <Accordion.Item
              v-for="category in fieldCategories"
              :key="category.id"
              :value="category.id"
            >
              <Accordion.Trigger>
                <span class="flex min-w-0 items-center gap-(--spacing-xs)">
                  <span class="truncate text-label-sm text-(--text-default)">
                    {{ category.label }}
                  </span>
                  <Tag
                    v-if="categoryFilterCount(category)"
                    :label="String(categoryFilterCount(category))"
                    severity="info"
                    size="small"
                  />
                </span>
              </Accordion.Trigger>

              <Accordion.Content :padded="false">
                <FieldRow
                  v-for="field in category.fields"
                  :key="field.id"
                  :field="field"
                  :checked="false"
                  :count="fieldCounts[field.id] ?? 0"
                  :labels="labels"
                  :filterable="canFilterField(field)"
                  :events="events"
                  :applied="filters[field.id] ?? []"
                  :count-state="countState"
                  @toggle-column="toggleColumn(field.id, category.fields)"
                  @toggle-value="(value) => toggleFieldValue(field.id, value)"
                />
              </Accordion.Content>
            </Accordion.Item>
          </Accordion>
        </div>

        <p
          v-if="!hasFieldMatches"
          class="px-(--spacing-xs) py-(--spacing-sm) text-body-sm text-(--text-muted)"
        >
          {{ copy.noFieldsMatch(fieldSearch) }}
        </p>
      </div>
    </ScrollArea>
  </div>
</template>
