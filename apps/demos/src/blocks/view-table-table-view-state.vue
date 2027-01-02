<script setup lang="ts">
  import Button from '@aziontech/ui/button'
  import EmptyState from '@aziontech/ui/empty-state'
  import ListState from '@aziontech/ui/list-state'
  import {
    type ResourceErrorInput,
    resourceErrorMessage,
    toResourceError
  } from '@aziontech/ui/utils/resource-error'
  import { computed } from 'vue'

  import { TABLE_COPY, type TableCopy } from './view-table.table-copy'
  import type { TableViewNoun } from './view-table.vue'

  export interface TableViewStateProps {
    /** Why the rows could not load; empty while nothing failed. */
    error?: ResourceErrorInput
    /** The list has no row and no filter hides one. */
    empty?: boolean
    /** What a row is called, in the titles, the description and Create. */
    noun: TableViewNoun
    /** The rows carry domains, so the description names them. */
    domains?: boolean
    /** Where Create links. */
    createHref: string
    /** Copy that replaces the English defaults, key by key. */
    labels?: Partial<TableCopy>
  }

  const props = withDefaults(defineProps<TableViewStateProps>(), {
    error: undefined,
    empty: false,
    domains: false,
    labels: () => ({})
  })

  const emit = defineEmits<{
    create: [event: MouseEvent]
    retry: [event: MouseEvent]
  }>()

  const copy = computed<TableCopy>(() => ({ ...TABLE_COPY, ...props.labels }))
  const typed = computed(() => toResourceError(props.error))
  const errorTitle = computed(
    () => (typed.value?.detail && typed.value.title) || copy.value.errorTitle(props.noun)
  )
  const message = computed(() => {
    if (!typed.value) return ''
    const text = resourceErrorMessage(props.error) || copy.value.loadError
    const id = typed.value.requestId
    return id ? copy.value.requestId(text, id) : text
  })
</script>

<template>
  <ListState
    class="flex-1"
    :error="message"
    :error-title="errorTitle"
    :count="empty ? 0 : 1"
    :empty-title="copy.emptyTitle(noun)"
    @retry="(event: MouseEvent) => emit('retry', event)"
  >
    <template #empty>
      <EmptyState
        role="none"
        size="medium"
        class="flex-1"
        icon="az az-box"
        :title="copy.emptyTitle(noun)"
        :description="copy.emptyDescription(noun, domains)"
      >
        <template #actions>
          <Button
            :label="copy.create(noun)"
            icon="az az-plus"
            variant="primary"
            size="medium"
            :href="createHref"
            @click="(event: MouseEvent) => emit('create', event)"
          />
        </template>
      </EmptyState>
    </template>
  </ListState>
</template>
