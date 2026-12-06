<script setup lang="ts">
  import Button from '@aziontech/ui/button'
  import CopyButton from '@aziontech/ui/copy-button'
  import EmptyState from '@aziontech/ui/empty-state'
  import StatusCode from '@aziontech/ui/status-code'
  import {
    type ResourceErrorInput,
    resourceErrorKind,
    toResourceError
  } from '@aziontech/ui/utils/resource-error'
  import { computed } from 'vue'

  export interface ResourceErrorStateProps {
    /** The failed request: a message, or the typed error with its status and request ID. */
    error: ResourceErrorInput
    /** The resource the page asked for, named in the copy. */
    label: string
  }

  const props = defineProps<ResourceErrorStateProps>()

  const emit = defineEmits<{
    retry: [event: MouseEvent]
  }>()

  const kind = computed(() => resourceErrorKind(props.error))
  const details = computed(() => toResourceError(props.error) ?? {})

  const code = computed(() => {
    if (details.value.status) return details.value.status
    if (kind.value === 'not-found') return 404
    return ''
  })

  const title = computed(() => {
    if (kind.value === 'permission') return `You don't have access to ${props.label}`
    if (kind.value === 'not-found') return `Couldn't find ${props.label}`
    return details.value.title ?? `Couldn't load ${props.label}`
  })

  const description = computed(() => {
    if (kind.value === 'permission')
      return 'Ask an account owner to grant you access. Quote the request ID if you contact support.'
    if (kind.value === 'not-found')
      return details.value.detail ?? 'It may have been deleted, or the link may be out of date.'
    return details.value.detail ?? 'Something went wrong on our side. Try again in a moment.'
  })
</script>

<template>
  <div
    class="flex min-h-0 w-full flex-1 flex-col items-center justify-center px-(--spacing-md) py-(--spacing-xl)"
    :data-type="kind"
    data-testid="resource-error-state"
  >
    <h1 class="sr-only">{{ label }}</h1>
    <div class="w-full max-w-(--container-md)">
      <EmptyState
        :title="title"
        :description="description"
        :severity="kind === 'generic' ? 'danger' : 'neutral'"
        :icon="code ? '' : 'az az-triangle-alert'"
      >
        <template
          v-if="code"
          #icon
        >
          <StatusCode :code="code" />
        </template>
        <template #actions>
          <Button
            v-if="kind === 'generic'"
            label="Retry"
            variant="secondary"
            size="medium"
            icon="az az-refresh"
            @click="(event: MouseEvent) => emit('retry', event)"
          />
          <p
            v-if="details.requestId"
            class="m-0 inline-flex items-center justify-center gap-(--spacing-2xs) text-body-xs text-(--text-muted)"
          >
            ID
            <bdi class="text-label-code-sm text-(--text-default)">{{ details.requestId }}</bdi>
            <CopyButton
              :value="details.requestId"
              aria-label="Copy the request ID"
              copied-label="Request ID copied"
              size="small"
            />
          </p>
        </template>
      </EmptyState>
    </div>
  </div>
</template>
