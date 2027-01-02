<script setup lang="ts">
  import CodeBlock, { type CodeBlockTab } from '@aziontech/ui/code-block'
  import Tag from '@aziontech/ui/tag'
  import Trace, { type TraceView } from '@aziontech/ui/trace'
  import { computed } from 'vue'

  import { type EventRow, hasEventValue, statusSeverity } from './view-events-explorer.event-log'
  import { EVENTS_EXPLORER_COPY, type EventsExplorerCopy } from './view-events-explorer.events-explorer-copy'
  import type { EventsExplorerDocumentRow } from './view-events-explorer.use-events-explorer-document'
  import type {
    EventsExplorerDocumentField,
    EventsExplorerEvent
  } from './view-events-explorer.vue'

  export interface EventDocumentProps {
    /** The open event. */
    event: EventRow
    /** Every field of the event, for the document-fields slot. */
    fields: EventsExplorerDocumentField[]
    /** The summary rows shown when the slot is left out. */
    rows: EventsExplorerDocumentRow[]
    /** The JSON tab of the event. */
    tabs: CodeBlockTab[]
    /** Copy that replaces the English defaults, key by key. */
    labels?: Partial<EventsExplorerCopy>
  }

  const props = withDefaults(defineProps<EventDocumentProps>(), { labels: () => ({}) })

  const traceView = defineModel<TraceView>('traceView', { required: true })

  const copy = computed<EventsExplorerCopy>(() => ({ ...EVENTS_EXPLORER_COPY, ...props.labels }))

  defineSlots<{
    /** Replaces the fields of the event. */
    'document-fields'?(props: {
      event: EventsExplorerEvent
      fields: EventsExplorerDocumentField[]
    }): unknown
  }>()
</script>

<template>
  <div class="flex min-w-0 flex-col">
    <div class="flex min-w-0 flex-col gap-(--spacing-md) p-(--spacing-md) pb-(--spacing-lg)">
      <div class="flex min-w-0 flex-col gap-(--spacing-xs)">
        <div class="flex min-w-0 items-start gap-(--spacing-xs)">
          <Tag
            v-if="hasEventValue(event, 'status')"
            :label="String(event.status)"
            :severity="statusSeverity(event.status)"
            size="small"
            class="shrink-0"
          />
          <p
            v-if="event.heading"
            class="min-w-0 wrap-anywhere text-body-code-md text-(--text-default)"
            data-testid="event-document__heading"
          >
            <bdi>{{ event.heading }}</bdi>
          </p>
        </div>
        <p class="text-label-code-sm tabular-nums text-(--text-muted)">
          <bdi>{{ event.time }}</bdi>
        </p>
      </div>

      <slot
        name="document-fields"
        :event="event"
        :fields="fields"
      >
        <dl
          class="grid min-w-0 grid-cols-[minmax(0,8rem)_minmax(0,1fr)] items-baseline gap-x-(--spacing-md) gap-y-(--spacing-sm)"
        >
          <template
            v-for="row in rows"
            :key="row.id"
          >
            <dt class="min-w-0 text-label-sm text-(--text-muted)">{{ row.label }}</dt>
            <dd class="m-0 min-w-0 break-words text-body-code-sm text-(--text-default)">
              <bdi>{{ row.value }}</bdi>
            </dd>
          </template>
        </dl>
      </slot>
    </div>

    <div
      v-if="event.spans?.length"
      class="flex min-w-0 flex-col gap-(--spacing-xs) pb-(--spacing-lg)"
    >
      <h3 class="px-(--spacing-md) text-label-sm text-(--text-default)">{{ copy.trace }}</h3>
      <div class="border-y border-(--border-muted)">
        <Trace
          :key="event.id"
          v-model:view="traceView"
          :spans="event.spans"
          :bordered="false"
          highlight-critical-path
          :aria-label="copy.traceAriaLabel(String(event.requestId ?? event.id))"
        />
      </div>
    </div>

    <div class="flex min-w-0 flex-col gap-(--spacing-xs)">
      <h3 class="px-(--spacing-md) text-label-sm text-(--text-default)">
        {{ copy.eventDocument }}
      </h3>
      <div class="min-w-0">
        <CodeBlock
          :tabs="tabs"
          :bordered="false"
          show-line-numbers
          :copy-aria-label="copy.copyDocumentAriaLabel"
          class="w-full"
        />
      </div>
    </div>
  </div>
</template>
