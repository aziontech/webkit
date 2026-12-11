<script setup lang="ts">
  import CollectionPreferences from '@aziontech/ui/collection-preferences'
  import IconButton from '@aziontech/ui/icon-button'
  import PropertyFilter from '@aziontech/ui/property-filter'
  import Select from '@aziontech/ui/select'
  import Tooltip from '@aziontech/ui/tooltip'
  import type {
    CollectionPreferencesProps,
    CollectionPropertyFilterProps
  } from '@aziontech/ui/use-collection'
  import { computed } from 'vue'

  import { TICKET_INBOX_COPY, type TicketInboxCopy } from './view-ticket-inbox.ticket-inbox-copy'
  import type { TicketInboxView } from './view-ticket-inbox.vue'

  export interface InboxControlsProps {
    /** The saved views, in order, each with its ticket count. */
    views: TicketInboxView[]
    /** The filter bindings from the collection. */
    propertyFilterProps: CollectionPropertyFilterProps
    /** The preferences bindings from the collection. */
    preferencesProps: CollectionPreferencesProps
    /** A request is in flight. */
    loading?: boolean
    /** The list cannot be filtered yet (first load or failure). */
    disabled?: boolean
    /** Copy that replaces the English defaults, key by key. */
    labels?: Partial<TicketInboxCopy>
  }

  const props = withDefaults(defineProps<InboxControlsProps>(), {
    loading: false,
    disabled: false,
    labels: () => ({})
  })

  const emit = defineEmits<{
    refresh: [event: MouseEvent]
  }>()

  const viewKey = defineModel<string>('viewKey', { required: true })

  const copy = computed<TicketInboxCopy>(() => ({ ...TICKET_INBOX_COPY, ...props.labels }))

  const labelOf = (view: TicketInboxView) =>
    view.urgent && view.count > 0
      ? copy.value.viewOptionUrgent(view.label, view.count)
      : copy.value.viewOption(view.label, view.count)

  const shownView = computed(() => props.views.find((entry) => entry.key === viewKey.value))

  const displayView = (key: string | undefined) => {
    const view = props.views.find((entry) => entry.key === key)
    return view ? labelOf(view) : copy.value.view
  }

  const onViewChange = (key: string | undefined) => {
    if (key !== undefined) viewKey.value = key
  }
</script>

<template>
  <div class="flex w-full flex-wrap items-start gap-(--spacing-xs)">
    <div class="w-full @2xl/controls:w-(--container-3xs) @2xl/controls:shrink-0">
      <Select
        :model-value="shownView?.key"
        size="medium"
        :placeholder="copy.view"
        :disabled="!views.length"
        :display-value="displayView"
        @update:model-value="onViewChange"
      >
        <Select.Trigger
          :aria-label="copy.view"
          class="w-full"
        />
        <Select.Content>
          <Select.Item
            v-for="view in views"
            :key="view.key"
            :value="view.key"
          >
            {{ labelOf(view) }}
          </Select.Item>
        </Select.Content>
      </Select>
    </div>
    <div class="flex min-w-0 flex-1 basis-(--container-3xs) items-start gap-(--spacing-xs)">
      <div class="flex min-w-0 grow">
        <PropertyFilter
          v-bind="propertyFilterProps"
          :show-clear="loading || propertyFilterProps.totalCount > 0"
          :placeholder="copy.filterPlaceholder"
          :aria-label="copy.filterAriaLabel"
          :disabled="disabled"
        />
      </div>
      <div class="flex shrink-0 items-center gap-(--spacing-xs)">
        <Tooltip
          :content="copy.refresh"
          class="shrink-0"
        >
          <IconButton
            icon="az az-refresh"
            variant="outline"
            size="medium"
            :loading="loading"
            :aria-label="copy.refresh"
            @click="(event: MouseEvent) => emit('refresh', event)"
          />
        </Tooltip>
        <CollectionPreferences
          v-bind="preferencesProps"
          :title="copy.preferencesTitle"
          :disabled="disabled"
        />
      </div>
    </div>
  </div>
</template>
