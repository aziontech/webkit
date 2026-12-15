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

  import { TABLE_COPY, type TableCopy } from './view-table.table-copy'
  import type { TableViewNoun } from './view-table.vue'

  export interface TableViewErrorProps {
    /** Why the rows could not load: a 401 or 403 is a permission state, a 404 a not-found state, anything else a danger alert. */
    error: ResourceErrorInput
    /** What a row is called, in the permission state. */
    noun: TableViewNoun
    /** The page title, in the not-found state. */
    title: string
    /** Copy that replaces the English defaults, key by key. */
    labels?: Partial<TableCopy>
  }

  const props = withDefaults(defineProps<TableViewErrorProps>(), { labels: () => ({}) })

  const emit = defineEmits<{ retry: [event: MouseEvent] }>()

  const copy = computed<TableCopy>(() => ({ ...TABLE_COPY, ...props.labels }))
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
          title: copy.value.permissionTitle(props.noun),
          description: copy.value.permissionDescription(props.noun)
        }
      : {
          icon: 'az az-search',
          title: copy.value.notFoundTitle(props.title),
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
  <Card
    v-else
    :padded="false"
    class="flex-1"
    data-testid="table-view-error"
    :data-type="kind"
  >
    <EmptyState
      size="medium"
      class="flex-1"
      :icon="blocked.icon"
      :title="blocked.title"
      :description="blocked.description"
    />
  </Card>
</template>
