<script setup lang="ts">
  import type { CodeBlockTab } from '@aziontech/ui/code-block'
  import DrawerContent from '@aziontech/ui/drawer-content'
  import Drawer from '@aziontech/ui/drawer-root'
  import DrawerTitle from '@aziontech/ui/drawer-title'
  import IconButton from '@aziontech/ui/icon-button'
  import PanelHeader from '@aziontech/ui/panel-header'
  import Tooltip from '@aziontech/ui/tooltip'
  import type { TraceView } from '@aziontech/ui/trace'
  import { computed, nextTick, useTemplateRef, watch } from 'vue'

  import type { EventRow } from './view-events-explorer.event-log'
  import { EVENTS_EXPLORER_COPY, type EventsExplorerCopy } from './view-events-explorer.events-explorer-copy'
  import type { EventsExplorerDocumentRow } from './view-events-explorer.use-events-explorer-document'
  import type {
    EventsExplorerDocumentField,
    EventsExplorerEvent
  } from './view-events-explorer.vue'
  import EventDocument from './view-events-explorer-parts-event-document.vue'

  export interface DocumentPanelProps {
    /** `pane` docks the document beside the log; `cover` lays it over the log inside a panel; `drawer` opens it over the page on a narrow screen. */
    variant: 'pane' | 'cover' | 'drawer'
    /** The open event, or null while none is open. */
    event: EventRow | null
    /** Every field of the event, for the document-fields slot. */
    fields: EventsExplorerDocumentField[]
    /** The summary rows shown when the slot is left out. */
    rows: EventsExplorerDocumentRow[]
    /** The JSON tab of the event. */
    tabs: CodeBlockTab[]
    /** The docked pane is collapsed: its content leaves the tab order. */
    collapsed?: boolean
    /** Copy that replaces the English defaults, key by key. */
    labels?: Partial<EventsExplorerCopy>
  }

  const props = withDefaults(defineProps<DocumentPanelProps>(), {
    collapsed: false,
    labels: () => ({})
  })

  const emit = defineEmits<{ close: [event: MouseEvent] }>()

  const open = defineModel<boolean>('open', { default: false })
  const traceView = defineModel<TraceView>('traceView', { required: true })

  defineSlots<{
    /** Replaces the fields of the event. */
    'document-fields'?(props: {
      event: EventsExplorerEvent
      fields: EventsExplorerDocumentField[]
    }): unknown
  }>()

  const asideEl = useTemplateRef<HTMLElement>('asideEl')
  let opener: HTMLElement | null = null

  const close = (event: MouseEvent) => {
    open.value = false
    emit('close', event)
  }

  const onEscape = (event: KeyboardEvent) => {
    if (event.key !== 'Escape' || props.variant !== 'cover' || event.defaultPrevented) return
    event.preventDefault()
    open.value = false
  }

  watch(asideEl, (element, _before, onCleanup) => {
    element?.addEventListener('keydown', onEscape)
    onCleanup(() => element?.removeEventListener('keydown', onEscape))
  })

  watch(open, async (isOpen) => {
    if (props.variant !== 'cover') return
    if (isOpen) opener = document.activeElement as HTMLElement | null
    const inside = isOpen || asideEl.value?.contains(document.activeElement)
    await nextTick()
    if (inside) (isOpen ? asideEl.value : opener)?.focus({ preventScroll: true })
  })

  const copy = computed<EventsExplorerCopy>(() => ({ ...EVENTS_EXPLORER_COPY, ...props.labels }))
</script>

<template>
  <aside
    v-if="variant === 'pane' || (variant === 'cover' && open)"
    ref="asideEl"
    tabindex="-1"
    :data-cover="variant === 'cover' || null"
    :inert="collapsed"
    aria-labelledby="event-document-title"
    :class="[
      'flex h-full min-h-0 min-w-0 flex-col border-s border-(--border-default) bg-(--bg-surface)',
      'outline-none focus-ring-inset data-cover:absolute data-cover:inset-0 data-cover:z-10 data-cover:border-s-0'
    ]"
  >
    <div
      class="flex items-center justify-between gap-(--spacing-xs) border-b border-(--border-default) px-(--spacing-md) bar-lg"
    >
      <h2
        id="event-document-title"
        class="min-w-0 truncate text-title-sm text-(--text-default)"
      >
        {{ copy.documentTitle }}
      </h2>
      <Tooltip :content="copy.close">
        <IconButton
          icon="az az-x"
          variant="ghost"
          size="small"
          :aria-label="copy.closeDocumentAriaLabel"
          @click="close"
        />
      </Tooltip>
    </div>
    <div class="min-h-0 min-w-0 flex-1 overflow-y-auto">
      <EventDocument
        v-if="event"
        v-model:trace-view="traceView"
        :event="event"
        :fields="fields"
        :rows="rows"
        :tabs="tabs"
        :labels="labels"
      >
        <template
          v-if="$slots['document-fields']"
          #document-fields="fieldsSlot"
        >
          <slot
            name="document-fields"
            v-bind="fieldsSlot"
          />
        </template>
      </EventDocument>
    </div>
  </aside>
  <Drawer
    v-else-if="variant === 'drawer'"
    v-model:open="open"
    size="large"
    side="end"
  >
    <DrawerContent>
      <PanelHeader class="w-full">
        <DrawerTitle>{{ copy.documentTitle }}</DrawerTitle>
      </PanelHeader>
      <div
        class="min-h-0 flex-1 overflow-auto outline-none"
        tabindex="-1"
        data-autofocus
      >
        <EventDocument
          v-if="event"
          v-model:trace-view="traceView"
          :event="event"
          :fields="fields"
          :rows="rows"
          :tabs="tabs"
          :labels="labels"
        >
          <template
            v-if="$slots['document-fields']"
            #document-fields="fieldsSlot"
          >
            <slot
              name="document-fields"
              v-bind="fieldsSlot"
            />
          </template>
        </EventDocument>
      </div>
    </DrawerContent>
  </Drawer>
</template>
