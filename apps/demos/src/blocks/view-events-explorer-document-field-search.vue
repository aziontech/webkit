<script setup lang="ts">
  import CopyButton from '@aziontech/ui/copy-button'
  import IconButton from '@aziontech/ui/icon-button'
  import Input from '@aziontech/ui/input'
  import Tooltip from '@aziontech/ui/tooltip'
  import { useAnnouncer } from '@aziontech/ui/use-announcer'
  import { computed, onMounted, ref, watch } from 'vue'

  import { holdsValue, sameValue } from './view-events-explorer.event-log'
  import { EVENTS_EXPLORER_COPY, type EventsExplorerCopy } from './view-events-explorer.events-explorer-copy'
  import type {
    EventsExplorerDocumentField,
    EventsExplorerFilters
  } from './view-events-explorer.vue'

  export interface DocumentFieldSearchProps {
    /** Every field of the open event. */
    fields: EventsExplorerDocumentField[]
    /** Id of the open event; a new one clears the search. */
    selectedKey: string
    /** Copy that replaces the English defaults, key by key. */
    labels?: Partial<EventsExplorerCopy>
  }

  const props = withDefaults(defineProps<DocumentFieldSearchProps>(), { labels: () => ({}) })

  const filters = defineModel<EventsExplorerFilters>('filters', { required: true })

  const exclusions = defineModel<EventsExplorerFilters>('exclusions', { required: true })

  const copy = computed<EventsExplorerCopy>(() => ({ ...EVENTS_EXPLORER_COPY, ...props.labels }))

  type AppliedValue = EventsExplorerDocumentField['raw']

  const documentQuery = ref('')

  watch(
    () => props.selectedKey,
    () => {
      documentQuery.value = ''
    }
  )

  const highlightParts = (text: string, term: string) => {
    if (!term) return [{ text, hit: false }]
    const parts: { text: string; hit: boolean }[] = []
    const lower = text.toLowerCase()
    let from = 0
    let at = lower.indexOf(term)
    while (at !== -1) {
      if (at > from) parts.push({ text: text.slice(from, at), hit: false })
      parts.push({ text: text.slice(at, at + term.length), hit: true })
      from = at + term.length
      at = lower.indexOf(term, from)
    }
    if (from < text.length) parts.push({ text: text.slice(from), hit: false })
    return parts
  }

  const shownRows = (fields: EventsExplorerDocumentField[]) => {
    const term = documentQuery.value.trim().toLowerCase()
    return fields
      .map((field) => ({ ...field, parts: highlightParts(field.value, term) }))
      .filter(
        (row) =>
          !term ||
          row.label.toLowerCase().includes(term) ||
          row.id.toLowerCase().includes(term) ||
          row.value.toLowerCase().includes(term)
      )
  }

  const documentStatus = computed(() => {
    if (!documentQuery.value.trim()) return ''
    return copy.value.fieldsMatch(shownRows(props.fields).length, props.fields.length)
  })

  const { announce, prepare } = useAnnouncer()
  onMounted(prepare)
  watch(documentStatus, (now) => announce(now))

  const shownFieldsJson = (fields: EventsExplorerDocumentField[]) =>
    JSON.stringify(Object.fromEntries(shownRows(fields).map((row) => [row.id, row.raw])), null, 2)

  const isIncluded = (id: string, value: AppliedValue) => holdsValue(filters.value[id] ?? [], value)

  const isExcluded = (id: string, value: AppliedValue) =>
    holdsValue(exclusions.value[id] ?? [], value)

  const without = (list: AppliedValue[] = [], value: AppliedValue) =>
    list.filter((item) => !sameValue(item, value))

  const includeValue = (id: string, value: AppliedValue) => {
    const current = filters.value[id] ?? []
    filters.value = {
      ...filters.value,
      [id]: holdsValue(current, value) ? without(current, value) : [...current, value]
    }
    exclusions.value = { ...exclusions.value, [id]: without(exclusions.value[id], value) }
  }

  const excludeValue = (id: string, value: AppliedValue) => {
    const current = exclusions.value[id] ?? []
    exclusions.value = {
      ...exclusions.value,
      [id]: holdsValue(current, value) ? without(current, value) : [...current, value]
    }
    filters.value = { ...filters.value, [id]: without(filters.value[id], value) }
  }

  const FIELD_ROW_CLASS =
    'group grid min-w-0 grid-cols-[minmax(0,7rem)_minmax(0,1fr)] items-center gap-x-(--spacing-sm) rounded-(--shape-control) px-(--spacing-xs) py-(--spacing-2xs) transition-colors ' +
    'duration-fast-02 ease-productive-entrance hover:bg-(--bg-hover) motion-reduce:transition-none'
</script>

<template>
  <div class="flex min-w-0 flex-col gap-(--spacing-xs)">
    <div class="flex min-w-0 items-center gap-(--spacing-xs)">
      <div class="min-w-0 flex-1">
        <Input
          v-model="documentQuery"
          size="small"
          :placeholder="copy.searchInEvent"
          :aria-label="copy.searchInEvent"
          class="w-full"
          data-testid="document-search"
        >
          <template #leading>
            <i
              class="az az-search"
              aria-hidden="true"
            />
          </template>
        </Input>
      </div>
      <Tooltip :content="copy.copyShownFields">
        <CopyButton
          :value="shownFieldsJson(fields)"
          variant="outline"
          size="small"
          :aria-label="copy.copyShownFields"
          :copied-label="copy.shownFieldsCopied"
          data-testid="document-copy"
        />
      </Tooltip>
    </div>
    <dl
      v-if="shownRows(fields).length"
      class="flex min-w-0 flex-col"
      data-testid="document-fields"
    >
      <div
        v-for="row in shownRows(fields)"
        :key="row.id"
        :class="FIELD_ROW_CLASS"
      >
        <dt class="min-w-0 truncate text-label-sm text-(--text-muted)">
          {{ row.label }}
        </dt>
        <dd class="m-0 flex min-w-0 items-center gap-(--spacing-xs)">
          <span class="min-w-0 flex-1 break-words text-body-code-sm text-(--text-default)">
            <template
              v-for="(part, index) in row.parts"
              :key="index"
            >
              <mark
                v-if="part.hit"
                class="rounded-(--shape-control) bg-(--bg-selected) text-inherit"
                >{{ part.text }}</mark
              >
              <template v-else>{{ part.text }}</template>
            </template>
          </span>
          <span
            v-if="row.filterable"
            class="flex shrink-0 items-center gap-(--spacing-2xs)"
          >
            <Tooltip :content="copy.filterByValue(row.label, row.value)">
              <IconButton
                icon="az az-zoom-in"
                variant="ghost"
                size="small"
                :aria-label="copy.filterByValue(row.label, row.value)"
                :aria-pressed="isIncluded(row.id, row.raw)"
                data-testid="document-include"
                @click="includeValue(row.id, row.raw)"
              />
            </Tooltip>
            <Tooltip :content="copy.excludeValue(row.label, row.value)">
              <IconButton
                icon="az az-zoom-out"
                variant="ghost"
                size="small"
                :aria-label="copy.excludeValue(row.label, row.value)"
                :aria-pressed="isExcluded(row.id, row.raw)"
                data-testid="document-exclude"
                @click="excludeValue(row.id, row.raw)"
              />
            </Tooltip>
          </span>
        </dd>
      </div>
    </dl>
    <p
      v-else
      class="px-(--spacing-xs) text-body-sm text-(--text-muted)"
    >
      {{ copy.noFieldMatches(documentQuery) }}
    </p>
  </div>
</template>
