<script setup lang="ts">
  import Button from '@aziontech/ui/button'
  import Card from '@aziontech/ui/card'
  import EmptyState from '@aziontech/ui/empty-state'
  import { computed } from 'vue'

  import { TABLE_COPY, type TableCopy } from './view-table.table-copy'
  import type { TableViewNoun } from './view-table.vue'

  export interface TableViewEmptyProps {
    /** What a row is called, in the title, the description and Create. */
    noun: TableViewNoun
    /** The rows carry domains, so the description names them. */
    domains?: boolean
    /** Where Create links. */
    createHref: string
    /** Copy that replaces the English defaults, key by key. */
    labels?: Partial<TableCopy>
  }

  const props = withDefaults(defineProps<TableViewEmptyProps>(), {
    domains: false,
    labels: () => ({})
  })

  const emit = defineEmits<{ create: [event: MouseEvent] }>()

  const copy = computed<TableCopy>(() => ({ ...TABLE_COPY, ...props.labels }))
</script>

<template>
  <Card
    :padded="false"
    class="flex-1"
  >
    <EmptyState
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
  </Card>
</template>
