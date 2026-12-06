<script setup lang="ts">
  import Alert from '@aziontech/ui/alert'
  import Card from '@aziontech/ui/card'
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
    permissionTitle: string
    permissionDescription: string
    notFoundTitle: string
    notFoundDescription: string
  }>()

  const emit = defineEmits<{ retry: [event: MouseEvent] }>()

  const kind = computed(() => resourceErrorKind(props.error))
  const typed = computed(() => toResourceError(props.error))
  const message = computed(() => {
    const text = resourceErrorMessage(props.error) || "The list didn't load."
    const id = typed.value?.requestId
    return id ? `${text} Request ID ${id}.` : text
  })
  const blocked = computed(() =>
    kind.value === 'permission'
      ? {
          icon: 'az az-lock',
          title: props.permissionTitle,
          description: props.permissionDescription
        }
      : { icon: 'az az-search', title: props.notFoundTitle, description: props.notFoundDescription }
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
  <Card
    v-else
    :padded="false"
    data-testid="table-view-error"
    :data-type="kind"
  >
    <EmptyState
      size="medium"
      :icon="blocked.icon"
      :title="blocked.title"
      :description="blocked.description"
    />
  </Card>
</template>
