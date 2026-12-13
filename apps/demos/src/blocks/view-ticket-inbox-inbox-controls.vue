<script setup lang="ts">
  import CollectionControls from '@aziontech/ui/collection-controls'
  import Select from '@aziontech/ui/select'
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
  <CollectionControls
    class="w-full"
    :property-filter-props="propertyFilterProps"
    :preferences-props="preferencesProps"
    :label="copy.filterAriaLabel"
    :loading="loading"
    :disabled="disabled"
    :show-clear="false"
    :show-download="false"
    @refresh="(event: MouseEvent) => emit('refresh', event)"
  >
    <template #leading>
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
    </template>
  </CollectionControls>
</template>
