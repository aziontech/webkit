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

  import { RESOURCE_COPY, type ResourceCopy } from './detail-resource.resource-copy'

  export interface ResourceErrorStateProps {
    /** The failed request: a message, or the typed error with its status and request ID. */
    error: ResourceErrorInput
    /** The name of the resource the page asked for; empty reads this resource. */
    name?: string
    /** The address of the resources list the not-found state links back to; empty hides View resources. */
    resourcesHref?: string
    /** Copy that replaces the English defaults, key by key. */
    labels?: Partial<ResourceCopy>
  }

  const props = withDefaults(defineProps<ResourceErrorStateProps>(), {
    name: '',
    resourcesHref: '',
    labels: () => ({})
  })

  const emit = defineEmits<{
    /** Try again was pressed on a failed load. */
    retry: [event: MouseEvent]
  }>()

  const copy = computed<ResourceCopy>(() => ({ ...RESOURCE_COPY, ...props.labels }))

  const kind = computed(() => resourceErrorKind(props.error))
  const details = computed(() => toResourceError(props.error) ?? {})
  const subject = computed(() => props.name || copy.value.thisResource)

  const code = computed(() => {
    if (details.value.status) return details.value.status
    if (kind.value === 'not-found') return 404
    return ''
  })

  const title = computed(() => {
    if (kind.value === 'permission') return copy.value.errorPermissionTitle(subject.value)
    if (kind.value === 'not-found') return copy.value.errorNotFoundTitle(subject.value)
    return details.value.title ?? copy.value.errorLoadTitle(subject.value)
  })

  const description = computed(() => {
    if (kind.value === 'permission') return copy.value.errorPermissionDescription
    if (kind.value === 'not-found')
      return details.value.detail ?? copy.value.errorNotFoundDescription
    return details.value.detail ?? copy.value.errorLoadDescription
  })
</script>

<template>
  <div
    class="flex min-h-0 w-full flex-1 flex-col items-center justify-center px-(--spacing-md) py-(--spacing-xl)"
    :data-type="kind"
    data-testid="resource-error-state"
  >
    <h1 class="sr-only">{{ subject }}</h1>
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
            key="retry"
            v-if="kind === 'generic'"
            :label="copy.retry"
            variant="secondary"
            size="medium"
            icon="az az-refresh"
            @click="(event: MouseEvent) => emit('retry', event)"
          />
          <Button
            key="view-resources"
            v-else-if="kind === 'not-found' && resourcesHref"
            :label="copy.viewResources"
            variant="outline"
            size="medium"
            :href="resourcesHref"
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
