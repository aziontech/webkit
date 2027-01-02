<script setup lang="ts">
  import Checkbox from '@aziontech/ui/checkbox'
  import Field from '@aziontech/ui/field'
  import type { FilterMenuValue } from '@aziontech/ui/filter-menu'
  import Item from '@aziontech/ui/item-root'
  import Popover from '@aziontech/ui/popover'
  import Skeleton from '@aziontech/ui/skeleton'
  import { useLocale } from '@aziontech/ui/use-locale'
  import { computed } from 'vue'

  import {
    countFieldValues,
    type EventRow,
    fieldValueCounts,
    formatFieldValue,
    holdsValue
  } from './view-events-explorer.event-log'
  import { EVENTS_EXPLORER_COPY, type EventsExplorerCopy } from './view-events-explorer.events-explorer-copy'
  import type { EventsExplorerField } from './view-events-explorer.vue'

  export interface FieldRowProps {
    /** The field; locked fields always show. */
    field: EventsExplorerField & { locked?: boolean }
    /** Its column shows in the log. */
    checked: boolean
    /** Distinct values among the matching events. */
    count: number
    /** The log can be filtered by this field. */
    filterable: boolean
    /** The matching events, the source of its top values. */
    events: EventRow[]
    /** The values of the field applied as filters. */
    applied: FilterMenuValue[]
    /** Whether the count is known: the events are loading, or failed to load. */
    countState?: 'ready' | 'loading' | 'unknown'
    /** Copy that replaces the English defaults, key by key. */
    labels?: Partial<EventsExplorerCopy>
  }

  const props = withDefaults(defineProps<FieldRowProps>(), {
    labels: () => ({}),
    countState: 'ready'
  })

  const emit = defineEmits<{
    'toggle-column': []
    'toggle-value': [value: FilterMenuValue]
  }>()

  const copy = computed<EventsExplorerCopy>(() => ({ ...EVENTS_EXPLORER_COPY, ...props.labels }))

  const { formatNumber } = useLocale()

  const topValues = 6

  const topFieldValues = () => fieldValueCounts(props.events, props.field.id).slice(0, topValues)

  const fieldValueOverflow = () =>
    Math.max(0, countFieldValues(props.events, props.field.id) - topValues)

  const isValueApplied = (value: FilterMenuValue) => holdsValue(props.applied, value)

  const FIELD_ROW_CLASS =
    'group flex items-center gap-(--spacing-xs) rounded-(--shape-button) px-(--spacing-xs) py-(--spacing-2xs) transition-colors duration-fast-02 ease-productive-entrance ' +
    'hover:bg-(--bg-hover) motion-reduce:transition-none'

  const FIELD_COUNT_CLASS =
    'shrink-0 cursor-pointer text-label-code-sm tabular-nums text-(--text-muted) transition-colors duration-fast-02 ease-productive-entrance ' +
    'hover:text-(--text-default) group-hover:text-(--text-default) motion-reduce:transition-none'

  const COUNT_CLASS =
    'inline-flex min-h-6 min-w-6 items-center justify-center rounded-(--shape-control) border ' +
    'border-(--border-default) px-(--spacing-2xs) transition-colors duration-fast-02 ease-productive-entrance hover:bg-(--bg-hover) motion-reduce:transition-none'
</script>

<template>
  <div
    :data-field-row="field.id"
    :class="FIELD_ROW_CLASS"
  >
    <div class="min-w-0 flex-1">
      <Field
        orientation="horizontal"
        :disabled="field.locked"
      >
        <Checkbox
          :model-value="checked"
          @update:model-value="emit('toggle-column')"
        />
        <Field.Label>
          <span class="truncate">{{ field.label }}</span>
        </Field.Label>
      </Field>
    </div>

    <span
      v-if="countState === 'loading'"
      class="shrink-0 px-(--spacing-2xs)"
      data-testid="field-row__count-loading"
    >
      <Skeleton
        width="1.5rem"
        height="0.75rem"
      />
    </span>

    <span
      v-else-if="countState === 'unknown'"
      class="shrink-0 px-(--spacing-2xs) text-label-code-sm text-(--text-muted)"
      :aria-label="copy.valuesUnknownAriaLabel(field.label)"
    >
      –
    </span>

    <Popover
      v-else-if="filterable && count"
      side="end"
      align="start"
    >
      <div :class="FIELD_COUNT_CLASS">
        <Popover.Trigger
          role="button"
          tabindex="0"
          :aria-label="copy.filterByFieldAriaLabel(field.label, count, formatNumber(count))"
        >
          <span
            data-testid="field-row__count"
            :class="COUNT_CLASS"
            >{{ formatNumber(count) }}</span
          >
        </Popover.Trigger>
      </div>

      <Popover.Content>
        <div class="flex min-w-0 flex-col p-(--spacing-2xs)">
          <p class="px-(--spacing-xs) py-(--spacing-2xs) text-label-sm text-(--text-muted)">
            {{ copy.topValues(field.label) }}
          </p>

          <Item
            v-for="entry in topFieldValues()"
            :key="String(entry.value)"
            clickable
            variant="option"
            :aria-pressed="isValueApplied(entry.value)"
            @click="emit('toggle-value', entry.value)"
          >
            <span class="flex min-w-0 flex-1 items-center gap-(--spacing-xs)">
              <span class="min-w-0 flex-1 truncate text-body-code-sm text-(--text-default)">
                <bdi>{{ formatFieldValue(field, entry.value, formatNumber) }}</bdi>
              </span>
              <span class="shrink-0 text-label-code-sm tabular-nums text-(--text-muted)">
                <bdi>{{ formatNumber(entry.count) }}</bdi>
              </span>
              <i
                v-if="isValueApplied(entry.value)"
                class="az az-check shrink-0 text-(--primary)"
                aria-hidden="true"
              />
            </span>
          </Item>

          <p
            v-if="fieldValueOverflow()"
            class="px-(--spacing-xs) py-(--spacing-2xs) text-body-sm text-(--text-muted)"
          >
            {{ copy.moreValues(fieldValueOverflow(), formatNumber(fieldValueOverflow())) }}
          </p>
        </div>
      </Popover.Content>
    </Popover>

    <span
      v-else
      class="shrink-0 px-(--spacing-2xs) text-label-code-sm tabular-nums text-(--text-muted) data-empty:text-(--text-disabled)"
      :data-empty="count ? null : true"
      :aria-label="copy.distinctValues(count, formatNumber(count))"
    >
      <bdi>{{ formatNumber(count) }}</bdi>
    </span>
  </div>
</template>
