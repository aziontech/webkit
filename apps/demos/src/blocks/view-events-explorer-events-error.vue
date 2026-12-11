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

  const props = defineProps<{
    error: ResourceErrorInput
  }>()

  const emit = defineEmits<{ retry: [event: MouseEvent] }>()

  const kind = computed(() => resourceErrorKind(props.error))
  const typed = computed(() => toResourceError(props.error))
  const message = computed(() => {
    const text = resourceErrorMessage(props.error) || "The events didn't load."
    const id = typed.value?.requestId
    return id ? `${text} Request ID ${id}.` : text
  })
  const blocked = computed(() =>
    kind.value === 'permission'
      ? {
          icon: 'az az-lock',
          title: "You can't view these events",
          description:
            "Your role doesn't include access to events. Ask an account owner for access."
        }
      : {
          icon: 'az az-search',
          title: 'Events not found',
          description: 'The workload or the data source of these events no longer exists.'
        }
  )
</script>

<template>
  <Alert
    v-if="kind === 'generic'"
    severity="danger"
    :title="typed?.detail ? (typed.title ?? '') : ''"
    :label="message"
    action-label="Retry"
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
