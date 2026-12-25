<script setup lang="ts">
  import Alert from '@aziontech/ui/alert'
  import EmptyState from '@aziontech/ui/empty-state'
  import {
    type ResourceErrorInput,
    resourceErrorKind,
    resourceErrorMessage,
    toResourceError
  } from '@aziontech/ui/utils/resource-error'
  import { computed } from 'vue'

  import { EVENTS_EXPLORER_COPY, type EventsExplorerCopy } from './view-events-explorer.events-explorer-copy'

  export interface EventsErrorProps {
    /** Why the events could not load: a 401 or 403 is a permission state, a 404 a not-found state, anything else a danger alert. */
    error: ResourceErrorInput
    /** Copy that replaces the English defaults, key by key. */
    labels?: Partial<EventsExplorerCopy>
  }

  const props = withDefaults(defineProps<EventsErrorProps>(), { labels: () => ({}) })

  const emit = defineEmits<{ retry: [event: MouseEvent] }>()

  const copy = computed<EventsExplorerCopy>(() => ({ ...EVENTS_EXPLORER_COPY, ...props.labels }))
  const kind = computed(() => resourceErrorKind(props.error))
  const typed = computed(() => toResourceError(props.error))
  const message = computed(() => {
    const text = resourceErrorMessage(props.error) || copy.value.loadError
    const id = typed.value?.requestId
    return id ? copy.value.requestId(text, id) : text
  })
  const blocked = computed(() =>
    kind.value === 'permission'
      ? {
          icon: 'az az-lock',
          title: copy.value.permissionTitle,
          description: copy.value.permissionDescription
        }
      : {
          icon: 'az az-search',
          title: copy.value.notFoundTitle,
          description: copy.value.notFoundDescription
        }
  )
</script>

<template>
  <Alert
    v-if="kind === 'generic'"
    severity="danger"
    :title="typed?.detail ? (typed.title ?? '') : ''"
    :label="message"
    :action-label="copy.retry"
    @action="(event: MouseEvent) => emit('retry', event)"
  />
  <EmptyState
    v-else
    bordered
    size="medium"
    data-testid="events-error"
    :data-type="kind"
    :icon="blocked.icon"
    :title="blocked.title"
    :description="blocked.description"
  />
</template>
