<script setup lang="ts">
  import Button from '@aziontech/ui/button'
  import CopyText from '@aziontech/ui/copy-text'
  import EmptyState from '@aziontech/ui/empty-state'
  import StatusCode from '@aziontech/ui/status-code'
  import {
    type ResourceErrorInput,
    resourceErrorKind,
    toResourceError
  } from '@aziontech/ui/utils/resource-error'
  import { computed } from 'vue'

  import { VERSION_COPY, type VersionCopy } from '../version-copy'

  export interface ResourceErrorStateProps {
    /** The failed request: a message, or the typed error with its status and request ID. */
    error: ResourceErrorInput
    /** The resource the page asked for, named in the copy. */
    label: string
    /** Copy that replaces the English defaults, key by key. */
    labels?: Partial<VersionCopy>
  }

  const props = withDefaults(defineProps<ResourceErrorStateProps>(), { labels: () => ({}) })

  const copy = computed<VersionCopy>(() => ({ ...VERSION_COPY, ...props.labels }))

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
    if (kind.value === 'permission') return copy.value.noAccessTitle(props.label)
    if (kind.value === 'not-found') return copy.value.notFoundSubjectTitle(props.label)
    return details.value.title ?? copy.value.loadFailedTitle(props.label)
  })

  const description = computed(() => {
    if (kind.value === 'permission') return copy.value.noAccessDescription
    if (kind.value === 'not-found')
      return details.value.detail ?? copy.value.notFoundSubjectDescription
    return details.value.detail ?? copy.value.loadFailedDescription
  })
</script>

<template>
  <div
    class="flex min-h-0 w-full flex-1 flex-col items-center justify-center px-(--spacing-md) py-(--spacing-xl)"
    data-block="detail/detail-version"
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
            :label="copy.retry"
            variant="secondary"
            size="medium"
            icon="az az-refresh"
            @click="(event: MouseEvent) => emit('retry', event)"
          />
          <p
            v-if="details.requestId"
            class="m-0 inline-flex items-baseline justify-center gap-(--spacing-2xs) text-body-xs text-(--text-muted)"
          >
            {{ copy.requestId }}
            <span class="flex min-w-0 text-label-code-sm text-(--text-default)">
              <CopyText
                :value="details.requestId"
                :aria-label="copy.copyRequestId"
                :copied-label="copy.requestIdCopied"
                size="small"
                :bordered="false"
              />
            </span>
          </p>
        </template>
      </EmptyState>
    </div>
  </div>
</template>
